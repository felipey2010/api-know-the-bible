import './setup'
import { emailService, type EmailMessage } from '../src/common/email/email'
import { env } from '../src/config/env'
import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID, generateKeyPairSync, sign } from 'node:crypto'
import request from 'supertest'
import { OAuth2Client } from 'google-auth-library'
import { database, prisma as db } from '../src/config/db'
import { logger } from '../src/config/logger'
import { app } from '../src/app'

database.configure(env.databaseUrl, logger)
const root = '/api/v1/auth'
const api = request(app)
const email = randomUUID() + '@example.com'
const googleEmail = randomUUID() + '@example.com'
const credentials = { email, password: 'Example password 123' }
after(async () => {
  try {
    await db.users.deleteMany({ where: { email: { in: [email, googleEmail] } } })
  } finally {
    await database.disconnect()
  }
})

test('registration, credentials, persistent profile, rotation and logout', async (t) => {
  const outbox: EmailMessage[] = []
  t.mock.method(emailService, 'send', async (mail: EmailMessage) => {
    outbox.push(mail)
  })
  await api
    .get('/healthz')
    .expect(200, { success: true, message: 'API is healthy', data: { status: 'ok' } })
  await api
    .get(root + '/me')
    .expect(401, { success: false, code: 'INVALID_SESSION', message: 'Invalid or expired session' })
  const registration = { ...credentials, nickname: 'Ruth', locale: 'pt-BR' }
  await api
    .post(root + '/register')
    .send({ ...registration, password: 'é'.repeat(37) })
    .expect(400)
  const { body: registrationResponse } = await api
    .post(root + '/register')
    .send({ ...registration, email: email.toUpperCase() })
    .expect(201)
  assert.equal(registrationResponse.success, true)
  assert.equal(registrationResponse.message, 'Verification code sent')
  assert.deepEqual(registrationResponse.data, { email, verification_required: true })
  assert.equal(outbox.length, 1)
  assert.equal(outbox[0]!.to, email)
  assert.match(outbox[0]!.text, /código/)
  const code = outbox[0]!.text.match(/\d{6}/)![0]
  const pending = await db.users.findUniqueOrThrow({
    where: { email },
    include: { sessions: true },
  })
  assert.equal(pending.sessions.length, 0)
  assert.notEqual(pending.verificationHash, code)
  await api
    .post(root + '/login')
    .send(credentials)
    .expect(403)
  await api
    .post(root + '/email-verification/resend')
    .send({ email })
    .expect(200)
  assert.equal(outbox.length, 1)
  const confirm = (code: string) =>
    api.post(root + '/email-verification/confirm').send({ email, code })
  await confirm(code === '000000' ? '000001' : '000000').expect(400)
  const confirmations = await Promise.all([confirm(code), confirm(code)])
  assert.deepEqual(confirmations.map((r) => r.status).sort(), [200, 400])
  await confirm(code).expect(400)
  const body = (
    await api
      .post(root + '/login')
      .send(credentials)
      .expect(200)
  ).body.data
  assert.deepEqual(body.user, {
    id: body.user.id,
    nickname: 'Ruth',
    locale: 'pt-BR',
    email,
    role: 'USER',
  })
  const stored = await db.users.findUniqueOrThrow({ where: { email }, include: { sessions: true } })
  assert.match(stored.passwordHash!, /^\$2/)
  assert.equal(JSON.stringify(stored).includes(body.refresh_token), false)
  await api
    .post(root + '/register')
    .send(registration)
    .expect(409)
  await api
    .post(root + '/login')
    .send({ ...credentials, password: 'wrong password' })
    .expect(401)
  await api
    .patch(root + '/me')
    .auth(body.access_token, { type: 'bearer' })
    .send({ locale: 'en', nickname: 'Rute' })
    .expect(200, {
      success: true,
      message: 'Profile updated',
      data: { ...body.user, locale: 'en', nickname: 'Rute' },
    })
  const login = await api
    .post(root + '/login')
    .send(credentials)
    .expect(200)
  assert.equal(login.body.message, 'Authentication successful')
  assert.equal(login.body.success, true)
  assert.equal(login.body.data.user.nickname, 'Rute')
  const refresh = () => api.post(root + '/refresh').send({ refresh_token: body.refresh_token })
  const responses = await Promise.all([refresh(), refresh()])
  assert.deepEqual(responses.map((r) => r.status).sort(), [200, 401])
  const rotated = responses.find((r) => r.status === 200)!.body.data
  const me = (token: string) => api.get(root + '/me').auth(token, { type: 'bearer' })
  assert.equal(responses.find((r) => r.status === 200)!.body.message, 'Session refreshed')
  await me(body.access_token).expect(401)
  await me(rotated.access_token).expect(200)
  await api
    .post(root + '/logout')
    .auth(rotated.access_token, { type: 'bearer' })
    .expect(200, { success: true, message: 'Session ended' })
  await me(rotated.access_token).expect(401)
  await api
    .post(root + '/refresh')
    .send({ refresh_token: rotated.refresh_token })
    .expect(401)
  await me(login.body.data.access_token).expect(200)
  await db.sessions.updateMany({
    where: { userId: stored.id },
    data: { accessUntil: new Date(0), expiresAt: new Date(0) },
  })
  await me(login.body.data.access_token).expect(401)
  await api
    .post(root + '/refresh')
    .send({ refresh_token: login.body.data.refresh_token })
    .expect(401)
})

test('Google verifies signature, audience, issuer, expiry and email before creating a session', async (t) => {
  const mail = t.mock.method(emailService, 'send', async () => {})
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  t.mock.method(OAuth2Client.prototype, 'getFederatedSignonCertsAsync', async () => ({
    certs: { local: publicKey.export({ type: 'spki', format: 'pem' }) },
  }))
  const now = Math.floor(Date.now() / 1000)
  const claims = {
    iss: 'https://accounts.google.com',
    aud: 'test-client',
    iat: now,
    exp: now + 3600,
    sub: randomUUID(),
    email: googleEmail,
    email_verified: true,
    name: 'Ana',
  }
  const encode = (data: object) => Buffer.from(JSON.stringify(data)).toString('base64url')
  function token(overrides: object = {}) {
    const data = encode({ alg: 'RS256', kid: 'local' }) + '.' + encode({ ...claims, ...overrides })
    return data + '.' + sign('RSA-SHA256', Buffer.from(data), privateKey).toString('base64url')
  }
  const google = (id_token: string) =>
    api.post(root + '/google').send({ id_token, locale: 'pt-BR' })
  for (const invalid of [
    { aud: 'another' },
    { iss: 'other' },
    { email_verified: false },
    { iat: now - 7200, exp: now - 3600 },
  ]) {
    await google(token(invalid)).expect(401)
  }
  await google(token().split('.').slice(0, 2).join('.') + '.invalid').expect(401)
  const first = await google(token()).expect(201)
  const again = await google(token()).expect(200)
  assert.equal(mail.mock.callCount(), 0)
  assert.ok((await db.users.findUniqueOrThrow({ where: { email: googleEmail } })).emailVerifiedAt)
  assert.equal(first.body.success, true)
  assert.equal(first.body.message, 'Account created with Google')
  assert.equal(again.body.message, 'Authentication successful')
  assert.equal(first.body.data.user.id, again.body.data.user.id)
  assert.equal(first.body.data.user.locale, 'pt-BR')
  assert.equal(first.body.data.user.role, 'USER')
  await api
    .get(root + '/me')
    .auth(first.body.data.access_token, { type: 'bearer' })
    .expect(200, { success: true, message: 'Authenticated account', data: first.body.data.user })
  await google(token({ sub: randomUUID() })).expect(409)
  await api
    .post(root + '/login')
    .send({ ...credentials, email: googleEmail })
    .expect(401)
  const clientId = env.googleClientId
  env.googleClientId = undefined
  t.after(() => {
    env.googleClientId = clientId
  })
  await api
    .post(root + '/google')
    .send({ id_token: token() })
    .expect(503)
})

test('middleware uses the shared failure format', async () => {
  await api
    .get('/missing')
    .expect(404, { success: false, code: 'NOT_FOUND', message: 'Route not found' })
  await api
    .post(root + '/login')
    .type('json')
    .send('{')
    .expect(400, { success: false, code: 'MALFORMED_BODY', message: 'Malformed request body' })
  const { body } = await api
    .post(root + '/login')
    .send({})
    .expect(400)
  assert.equal(body.success, false)
  assert.equal(body.code, 'INVALID_REQUEST')
  assert.ok(body.errors.length)
})
