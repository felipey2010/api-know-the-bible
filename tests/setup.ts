import 'dotenv/config'

// Select the test database before the application loads its shared Prisma client.
if (process.env.TEST_DATABASE_URL) process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
Object.assign(process.env, {
  NODE_ENV: 'test',
  LOG_LEVEL: 'silent',
  GOOGLE_CLIENT_ID: 'test-client',
  EMAIL_PROVIDER: 'SMTP',
  EMAIL_FROM: 'test@example.com',
  SMTP_HOST: '127.0.0.1',
  SMTP_PORT: '1',
  SMTP_USERNAME: '',
  SMTP_PASSWORD: '',
  EMAIL_VERIFICATION_MAX_ATTEMPTS: '5',
  EMAIL_VERIFICATION_RESEND_COOLDOWN_SECONDS: '60',
})
