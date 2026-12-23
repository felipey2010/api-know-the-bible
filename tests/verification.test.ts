import './setup'
import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import request from 'supertest'
import { app } from '../src/app'
import { database, prisma } from '../src/config/db'
import { env } from '../src/config/env'
import { logger } from '../src/config/logger'
import { emailService, type EmailMessage } from '../src/common/email/email'

test('failed delivery can be retried and expired or exhausted codes cannot verify', async (t) => {
  database.configure(env.databaseUrl, logger)
  const email = randomUUID() + '@example.com'
  t.after(async () => {
    await prisma.users.deleteMany({ where: { email } })
    await database.disconnect()
  })
  const api = request(app)
  const root = '/api/v1/auth'
  let code = ''
  const delivery = t.mock.method(emailService, 'send', async () => {
    throw new Error('private provider details')
  })
  const failure = await api
    .post(root + '/register')
    .send({ email, password: 'Test password', nickname: 'Ana' })
    .expect(503)
  assert.equal(failure.body.code, 'EMAIL_DELIVERY_FAILED')
  assert.ok(!failure.text.includes('private provider details'))
  delivery.mock.mockImplementation(async (mail: EmailMessage) => {
    code = mail.text.match(/\d{6}/)![0]
  })
  const resend = () =>
    api
      .post(root + '/email-verification/resend')
      .send({ email })
      .expect(200)
  const confirm = (value: string) =>
    api.post(root + '/email-verification/confirm').send({ email, code: value })
  await resend()
  assert.match(code, /^\d{6}$/)
  await prisma.users.update({
    where: { email },
    data: { verificationExpiresAt: new Date(0), verificationSentAt: new Date(0) },
  })
  await confirm(code).expect(400)
  await resend()
  for (let i = 0; i < 5; i++) await confirm(code === '000000' ? '111111' : '000000').expect(400)
  await confirm(code).expect(400)
  assert.equal((await prisma.users.findUniqueOrThrow({ where: { email } })).emailVerifiedAt, null)
})
