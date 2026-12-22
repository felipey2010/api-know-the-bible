export type Profile = { nickname: string; locale: 'en' | 'pt-BR' }

export type Credentials = { email: string; password: string }

export type GoogleLogin = { id_token: string; locale: Profile['locale'] }

export type SessionData = {
  accessHash: string
  refreshHash: string
  accessUntil: Date
  expiresAt: Date
}
