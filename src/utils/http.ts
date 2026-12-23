import { env } from '../config/env'
import { logger } from '../config/logger'
import { errorFields } from '../common/utils/logger'
import { ErrorRequestHandler, Request, Response, RequestHandler } from 'express'
import Joi from 'joi'

const messages = {
  admin_required: 'Administrator access required',
  self_role_change: 'You cannot change your own role',
  user_not_found: 'User not found',
  email_verification_required: 'Verify your email before signing in',
  invalid_verification_code: 'Invalid or expired verification code',
  email_delivery_failed: 'Email delivery failed. Request another code.',
  invalid_request: 'Invalid request body',
  invalid_session: 'Invalid or expired session',
  invalid_credentials: 'Invalid email or password',
  invalid_google_token: 'Invalid Google ID token',
  google_not_configured: 'Google sign-in is unavailable',
  account_exists: 'Account already exists',
  not_found: 'Route not found',
  too_many_requests: 'Too many requests',
  malformed_body: 'Malformed request body',
  payload_too_large: 'Request body too large',
  unsupported_media_type: 'Unsupported request encoding',
  internal_server_error: 'Internal Server Error',
}

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: keyof typeof messages,
    readonly details?: unknown
  ) {
    super(messages[code])
  }
}

export const validate =
  (fields: Joi.SchemaMap): RequestHandler =>
  (req, _res, next) => {
    const { value, error } = Joi.object(fields).min(1).required().validate(req.body)
    if (error)
      return next(
        new HttpError(
          400,
          'invalid_request',
          error.details.map(({ path, message }) => ({ path, message }))
        )
      )
    req.body = value
    next()
  }

export const handle =
  (action: (req: Request, res: Response) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    action(req, res).catch(next)
  }

export const notFound: RequestHandler = (_req, _res, next) => next(new HttpError(404, 'not_found'))

function normalizeError(err: unknown): HttpError {
  if (err instanceof HttpError) return err
  if (err instanceof Error && 'type' in err) {
    switch (err.type) {
      case 'entity.parse.failed':
        return new HttpError(400, 'malformed_body')
      case 'entity.too.large':
        return new HttpError(413, 'payload_too_large')
      case 'encoding.unsupported':
      case 'charset.unsupported':
        return new HttpError(415, 'unsupported_media_type')
      case 'request.size.invalid':
      case 'request.aborted':
        return new HttpError(400, 'invalid_request')
    }
  }
  logger.error('request.failed', errorFields(err))
  return new HttpError(500, 'internal_server_error')
}

export const errors: ErrorRequestHandler = (err, _req, res, _next) => {
  const error = normalizeError(err)
  res.locals.errorCode = error.code.toUpperCase()
  const message =
    error.status >= 500 && env.nodeEnv === 'production'
      ? messages.internal_server_error
      : error.message
  res.status(error.status).json({
    success: false,
    code: res.locals.errorCode,
    message,
    ...(error.details !== undefined && { errors: error.details }),
  })
}
