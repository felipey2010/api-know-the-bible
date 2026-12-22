import { OAuth2Client } from 'google-auth-library'
import { env } from '../../../config/env'
import { HttpError } from '../../../utils/http'

const client = new OAuth2Client()

export async function verifyGoogle(idToken: string) {
  const audiences = env.googleClientId
  if (!audiences?.length) throw new HttpError(503, 'google_not_configured')
  try {
    const ticket = await client.verifyIdToken({ idToken, audience: audiences })
    return ticket.getPayload()
  } catch {
    throw new HttpError(401, 'invalid_google_token')
  }
}

export function googleNickname(name: string | undefined, email: string) {
  return Array.from(name?.trim() || email.split('@')[0] || 'Learner')
    .slice(0, 60)
    .join('')
}
