import './setup'
import test from 'node:test'
import assert from 'node:assert/strict'
import { BrevoClient } from '@getbrevo/brevo'
import { Resend } from 'resend'
import nodemailer from 'nodemailer'
import { loadEnv } from '../src/config/env'
import { createEmailService } from '../src/common/email/email'

const base = { DATABASE_URL: 'postgresql://localhost/test', EMAIL_FROM: 'from@example.com' }
const message = { to: 'reader@example.com', subject: 'Verify', html: '<p>Test</p>', text: 'Test' }

test('provider configuration validates keys and SMTP credentials', () => {
  for (const provider of ['SMTP', 'BREVO', 'RESEND', 'OTHER']) {
    assert.throws(() => loadEnv({ ...base, EMAIL_PROVIDER: provider }))
  }
  assert.throws(() =>
    loadEnv({ ...base, EMAIL_PROVIDER: 'SMTP', SMTP_HOST: 'localhost', SMTP_USERNAME: 'only' })
  )
})
test('SMTP sends both formats using the configured sender', async (t) => {
  const send = t.mock.fn(async () => ({}))
  t.mock.method(nodemailer, 'createTransport', () => ({ sendMail: send }))
  const config = loadEnv({
    ...base,
    EMAIL_PROVIDER: 'SMTP',
    SMTP_HOST: 'localhost',
    SMTP_SECURE: 'false',
  })
  assert.equal(config.smtp.secure, false)
  await createEmailService(config).send(message)
  assert.deepEqual(send.mock.calls[0]?.arguments, [{ ...message, from: base.EMAIL_FROM }])
})
test('Brevo receives transactional email fields', async (t) => {
  const client = new BrevoClient({ apiKey: 'test' })
  const send = t.mock.method(
    Object.getPrototypeOf(client.transactionalEmails),
    'sendTransacEmail',
    async () => ({})
  )
  await createEmailService(
    loadEnv({ ...base, EMAIL_PROVIDER: 'BREVO', BREVO_API_KEY: 'test' })
  ).send(message)
  assert.deepEqual(send.mock.calls[0]?.arguments, [
    {
      sender: { email: base.EMAIL_FROM },
      to: [{ email: message.to }],
      subject: message.subject,
      textContent: message.text,
      htmlContent: message.html,
    },
  ])
})
test('Resend receives both formats and propagates rejected deliveries', async (t) => {
  let reject = false
  const send = t.mock.method(Resend.prototype, 'post', async () =>
    reject ? { error: { message: 'rejected' } } : { data: { id: 'test' }, error: null }
  )
  const service = createEmailService(
    loadEnv({ ...base, EMAIL_PROVIDER: 'RESEND', RESEND_API_KEY: 'test' })
  )
  await service.send(message)
  const payload = JSON.parse(JSON.stringify(send.mock.calls[0]?.arguments[1]))
  assert.deepEqual(payload, { ...message, from: base.EMAIL_FROM })
  reject = true
  await assert.rejects(service.send(message), /rejected/)
})
