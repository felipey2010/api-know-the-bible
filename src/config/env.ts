import { config } from 'dotenv'
import Joi from 'joi'
import { parseList } from '../utils/env'
import { logLevels, type LogLevel } from '../common/utils/logger'

config({ quiet: true })

const optional = Joi.string().trim().empty('')
const timeout = Joi.number().integer().min(1000)
const schema = Joi.object({
  LOG_LEVEL: Joi.string()
    .trim()
    .lowercase()
    .valid(...logLevels)
    .default('info'),
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  HOST: Joi.string().default('0.0.0.0'),
  PORT: Joi.number().port().default(5000),
  DATABASE_URL: Joi.string()
    .uri({ scheme: ['postgresql', 'postgres'] })
    .required(),
  CORS_ORIGINS: optional,
  GOOGLE_CLIENT_ID: optional,
  EMAIL_PROVIDER: Joi.string().trim().uppercase().valid('SMTP', 'BREVO', 'RESEND').required(),
  EMAIL_FROM: Joi.string()
    .trim()
    .email({ tlds: { allow: false } })
    .required(),
  SMTP_HOST: optional.when('EMAIL_PROVIDER', { is: 'SMTP', then: Joi.required() }),
  SMTP_PORT: Joi.number().port().default(587),
  SMTP_SECURE: Joi.boolean().default(false),
  SMTP_USERNAME: optional,
  SMTP_PASSWORD: Joi.string().empty(''),
  SMTP_CONNECTION_TIMEOUT_MS: timeout.default(10000),
  SMTP_GREETING_TIMEOUT_MS: timeout.default(10000),
  SMTP_SOCKET_TIMEOUT_MS: timeout.default(20000),
  BREVO_API_KEY: optional.when('EMAIL_PROVIDER', { is: 'BREVO', then: Joi.required() }),
  RESEND_API_KEY: optional.when('EMAIL_PROVIDER', { is: 'RESEND', then: Joi.required() }),
  EMAIL_VERIFICATION_CODE_EXPIRATION_MINUTES: Joi.number().integer().min(1).max(60).default(15),
  EMAIL_VERIFICATION_RESEND_COOLDOWN_SECONDS: Joi.number().integer().min(30).max(3600).default(60),
  EMAIL_VERIFICATION_MAX_ATTEMPTS: Joi.number().integer().min(1).max(10).default(5),
}).and('SMTP_USERNAME', 'SMTP_PASSWORD')

export function loadEnv(source: NodeJS.ProcessEnv = process.env) {
  const { value: v, error } = schema.validate(
    {
      ...source,
      EMAIL_PROVIDER: source.EMAIL_PROVIDER || source.EMAIL_SERVICE,
      EMAIL_FROM: source.EMAIL_FROM || source.SMTP_FROM,
    },
    { abortEarly: false, stripUnknown: true }
  )
  if (error)
    throw new Error(
      'Invalid environment settings: ' +
        error.details.map((d) => d.path.join('.') || 'SMTP_USERNAME/SMTP_PASSWORD').join(', ')
    )
  return {
    nodeEnv: String(v.NODE_ENV),
    logLevel: v.LOG_LEVEL as LogLevel,
    host: String(v.HOST),
    port: Number(v.PORT),
    databaseUrl: String(v.DATABASE_URL),
    origins: parseList(v.CORS_ORIGINS),
    googleClientId: v.GOOGLE_CLIENT_ID,
    provider: v.EMAIL_PROVIDER as 'SMTP' | 'BREVO' | 'RESEND',
    from: String(v.EMAIL_FROM),
    brevoKey: v.BREVO_API_KEY as string | undefined,
    resendKey: v.RESEND_API_KEY as string | undefined,
    smtp: {
      host: v.SMTP_HOST as string | undefined,
      port: Number(v.SMTP_PORT),
      secure: Boolean(v.SMTP_SECURE),
      connectionTimeout: Number(v.SMTP_CONNECTION_TIMEOUT_MS),
      greetingTimeout: Number(v.SMTP_GREETING_TIMEOUT_MS),
      socketTimeout: Number(v.SMTP_SOCKET_TIMEOUT_MS),
      auth: v.SMTP_USERNAME
        ? { user: String(v.SMTP_USERNAME), pass: String(v.SMTP_PASSWORD) }
        : undefined,
    },
    verification: {
      minutes: Number(v.EMAIL_VERIFICATION_CODE_EXPIRATION_MINUTES),
      cooldownSeconds: Number(v.EMAIL_VERIFICATION_RESEND_COOLDOWN_SECONDS),
      maxAttempts: Number(v.EMAIL_VERIFICATION_MAX_ATTEMPTS),
    },
  }
}
export type Env = ReturnType<typeof loadEnv>
export const env = loadEnv()
