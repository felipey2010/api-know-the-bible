import { createHash, randomBytes } from 'node:crypto'
import type { Request } from 'express'
import bcrypt from 'bcrypt'
import { HttpError } from '../../../utils/http'

export function bearer(req: Request) {
  const token = /^Bearer ([\w-]{43})$/i.exec(req.headers.authorization ?? '')?.[1]
  if (!token) throw unauthorized()
  return token
}

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

export const unauthorized = () => new HttpError(401, 'invalid_session')

const accessSeconds = 900
const refreshSeconds = 30 * 86400

export function tokens() {
  const access_token = randomBytes(32).toString('base64url')
  const refresh_token = randomBytes(32).toString('base64url')
  return {
    data: {
      accessHash: hashToken(access_token),
      refreshHash: hashToken(refresh_token),
      accessUntil: new Date(Date.now() + accessSeconds * 1000),
      expiresAt: new Date(Date.now() + refreshSeconds * 1000),
    },
    response: {
      access_token,
      refresh_token,
      token_type: 'Bearer',
      expires_in: accessSeconds,
      refresh_expires_in: refreshSeconds,
    },
  }
}

const cost = 12
const dummyHash = bcrypt.hashSync(randomBytes(32).toString('hex'), cost)

export const hashPassword = (password: string) => bcrypt.hash(password, cost)
// Perform the same work for unknown and Google-only accounts.

export async function matchesPassword(password: string, stored?: string | null) {
  const valid = await bcrypt.compare(password, stored ?? dummyHash)
  return Boolean(stored) && valid
}
