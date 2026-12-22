import { randomUUID } from 'node:crypto'
import type { RequestHandler } from 'express'
import { requestContext, type Logger } from '../common/utils/logger'
import { logger } from './logger'

export function createHttpLogger(log: Logger): RequestHandler {
  return (req, res, next) => {
    const requestId = randomUUID()
    const started = performance.now()
    res.setHeader('X-Request-Id', requestId)
    res.once('close', () => {
      const status = res.writableFinished ? res.statusCode : 499
      const level = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'http'
      // Express route templates are server-defined. Raw URLs may contain personal data.
      const route = typeof req.route?.path === 'string' ? req.route.path : undefined
      requestContext.run(requestId, () =>
        log[level](res.writableFinished ? 'http.completed' : 'http.aborted', {
          method: req.method,
          route,
          status,
          durationMs: Math.round((performance.now() - started) * 100) / 100,
          errorCode: res.locals.errorCode,
        })
      )
    })
    requestContext.run(requestId, next)
  }
}
export const httpLogger = createHttpLogger(logger)
