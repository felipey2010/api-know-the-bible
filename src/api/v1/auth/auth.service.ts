import { env } from '../../../config/env'
import { emailService } from '../../../common/email/email'
import { verificationMessage } from '../../../common/email/templates/email-verification'
import { generateCode, hashCode, matchesCode } from './auth.verification'
import { HttpError } from '../../../utils/http'
import { googleNickname, verifyGoogle } from './auth.google'
import {
  createPendingAccount,
  createGoogleSession,
  pendingAccount,
  reserveCode,
  cancelCode,
  recordAttempt,
  findCredentials,
  createSession,
  rotate,
  revoke,
  findActiveSession,
  updateProfile,
  deleteExpired,
} from './auth.repository'
import type { Credentials, Profile, GoogleLogin } from './auth.types'
import { hashPassword, hashToken, matchesPassword, tokens, unauthorized } from './auth.utils'

export async function me(token: string) {
  const session = await findActiveSession(hashToken(token))
  if (!session) throw unauthorized()
  return session.user
}

export async function register({ email, password, nickname, locale }: Credentials & Profile) {
  const passwordHash = await hashPassword(password)
  const result = await createPendingAccount({ email, passwordHash, nickname, locale })
  if (!result) throw new HttpError(409, 'account_exists')
  await resendVerification(email)
  return { email, verification_required: true }
}

export async function login({ email, password }: Credentials) {
  const account = await findCredentials(email)
  const valid = await matchesPassword(password, account?.passwordHash)
  if (!account || !valid) throw new HttpError(401, 'invalid_credentials')
  if (!account.emailVerifiedAt) {
    await resendVerification(email)
    throw new HttpError(403, 'email_verification_required')
  }
  const pair = tokens()
  const user = await createSession(account.id, pair.data)
  return { user, ...pair.response }
}

export async function google({ id_token, locale }: GoogleLogin) {
  const claims = await verifyGoogle(id_token)
  if (!claims?.sub || claims.email_verified !== true || !claims.email?.trim())
    throw new HttpError(401, 'invalid_google_token')
  const email = claims.email.trim().toLowerCase()
  const nickname = googleNickname(claims.name, email)
  const pair = tokens()
  const result = await createGoogleSession(
    { googleSub: claims.sub, email, nickname, locale },
    pair.data
  )
  if (!result) throw new HttpError(409, 'account_exists')
  return { ...result, ...pair.response }
}

export async function refresh(token: string) {
  const pair = tokens()
  if (!(await rotate(hashToken(token), pair.data))) throw unauthorized()
  return pair.response
}

export async function logout(token: string) {
  await revoke(hashToken(token))
}

export async function update(token: string, data: Partial<Profile>) {
  const user = await me(token)
  return updateProfile(user.id, data)
}

export async function clearExpiredSessions() {
  await deleteExpired()
}

export async function resendVerification(email: string) {
  const account = await pendingAccount(email)
  const { minutes, cooldownSeconds } = env.verification
  const cutoff = new Date(Date.now() - cooldownSeconds * 1000)
  if (!account || (account.verificationSentAt && account.verificationSentAt > cutoff)) return
  const code = generateCode()
  const hash = await hashCode(code)
  if (!(await reserveCode(account.id, hash, new Date(Date.now() + minutes * 60000), cutoff))) return
  try {
    await emailService.send(verificationMessage(email, account.locale, code, minutes))
  } catch {
    await cancelCode(account.id, hash)
    throw new HttpError(503, 'email_delivery_failed')
  }
}

export async function confirmVerification(email: string, code: string) {
  const account = await pendingAccount(email)
  const { maxAttempts } = env.verification
  const invalid = new HttpError(400, 'invalid_verification_code')
  if (
    !account?.verificationHash ||
    !account.verificationExpiresAt ||
    account.verificationExpiresAt <= new Date() ||
    account.verificationAttempts >= maxAttempts
  )
    throw invalid
  const valid = await matchesCode(code, account.verificationHash)
  const recorded = await recordAttempt(account.id, account.verificationHash, maxAttempts, valid)
  if (!valid || !recorded) throw invalid
}
