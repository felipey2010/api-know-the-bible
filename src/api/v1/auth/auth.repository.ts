import { randomUUID } from 'node:crypto'
import { Prisma } from '../../../generated/prisma/client'
import { prisma } from '../../../config/db'
import type { Profile, SessionData } from './auth.types'

const userFields = { id: true, email: true, nickname: true, locale: true, role: true } as const
export async function createPendingAccount(
  data: Profile & { email: string; passwordHash: string }
) {
  try {
    return await prisma.users.create({ data, select: { id: true } })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return null
    throw error
  }
}

export async function createGoogleSession(
  data: Profile & { email: string; googleSub: string },
  session: SessionData
) {
  try {
    return await prisma.$transaction(async (tx) => {
      // The candidate ID identifies a new account without a separate lookup.
      const id = randomUUID()
      // Only Google's stable subject can resume an existing account.
      const user = await tx.users.upsert({
        where: { googleSub: data.googleSub },
        update: {},
        create: { ...data, id, emailVerifiedAt: new Date() },
        select: userFields,
      })
      await tx.sessions.create({ data: { userId: user.id, ...session } })
      return { user, created: user.id === id }
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return null
    throw error
  }
}

export function findCredentials(email: string) {
  return prisma.users.findUnique({
    where: { email },
    select: { id: true, passwordHash: true, emailVerifiedAt: true },
  })
}

export async function createSession(userId: string, data: SessionData) {
  const { user } = await prisma.sessions.create({
    data: { userId, ...data },
    select: { user: { select: userFields } },
  })
  return user
}

export async function rotate(refreshHash: string, data: SessionData) {
  const result = await prisma.sessions.updateMany({
    where: { user: { emailVerifiedAt: { not: null } }, refreshHash, expiresAt: { gt: new Date() } },
    data,
  })
  return result.count === 1
}

export function revoke(accessHash: string) {
  return prisma.sessions.deleteMany({ where: { accessHash } })
}

export function findActiveSession(accessHash: string) {
  return prisma.sessions.findUnique({
    where: {
      user: { emailVerifiedAt: { not: null } },
      accessHash,
      accessUntil: { gt: new Date() },
      expiresAt: { gt: new Date() },
    },
    select: { user: { select: userFields } },
  })
}

export function updateProfile(id: string, data: Partial<Profile>) {
  const { nickname, locale } = data
  return prisma.users.update({ where: { id }, data: { nickname, locale }, select: userFields })
}

export function deleteExpired() {
  return prisma.sessions.deleteMany({ where: { expiresAt: { lte: new Date() } } })
}

export function pendingAccount(email: string) {
  return prisma.users.findFirst({
    where: { email, emailVerifiedAt: null, passwordHash: { not: null } },
    select: {
      id: true,
      locale: true,
      verificationHash: true,
      verificationExpiresAt: true,
      verificationAttempts: true,
      verificationSentAt: true,
    },
  })
}

export async function reserveCode(id: string, hash: string, expiresAt: Date, cutoff: Date) {
  const { count } = await prisma.users.updateMany({
    where: {
      id,
      emailVerifiedAt: null,
      OR: [{ verificationSentAt: null }, { verificationSentAt: { lte: cutoff } }],
    },
    data: {
      verificationHash: hash,
      verificationExpiresAt: expiresAt,
      verificationSentAt: new Date(),
      verificationAttempts: 0,
    },
  })
  return count === 1
}

const clearCode = {
  verificationHash: null,
  verificationExpiresAt: null,
  verificationSentAt: null,
  verificationAttempts: 0,
}
export function cancelCode(id: string, hash: string) {
  return prisma.users.updateMany({ where: { id, verificationHash: hash }, data: clearCode })
}

export async function recordAttempt(id: string, hash: string, maxAttempts: number, valid: boolean) {
  const now = new Date()
  const { count } = await prisma.users.updateMany({
    where: {
      id,
      emailVerifiedAt: null,
      verificationHash: hash,
      verificationExpiresAt: { gt: now },
      verificationAttempts: { lt: maxAttempts },
    },
    data: valid
      ? { ...clearCode, emailVerifiedAt: now }
      : { verificationAttempts: { increment: 1 } },
  })
  return count === 1
}
