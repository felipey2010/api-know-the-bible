import { AsyncLocalStorage } from 'node:async_hooks'

export const logLevels = [
  'trace',
  'debug',
  'http',
  'info',
  'warn',
  'error',
  'fatal',
  'silent',
] as const
export type LogLevel = (typeof logLevels)[number]
type Level = Exclude<LogLevel, 'silent'>
export type Logger = Record<Level, (message: string, fields?: LogFields) => void>

// Only operational metadata can be serialized. Never spread request or provider objects.
const allowedFields = [
  'method',
  'route',
  'status',
  'durationMs',
  'errorCode',
  'errorType',
  'provider',
  'port',
  'signal',
] as const
type LogFields = Partial<Record<(typeof allowedFields)[number], string | number>>
export const requestContext = new AsyncLocalStorage<string>()

export function errorFields(error: unknown): LogFields {
  const errorType = error instanceof Error ? error.name : 'UnknownError'
  const code = error instanceof Error && 'code' in error ? error.code : undefined
  return {
    errorType: /^[A-Za-z]{1,60}$/.test(errorType) ? errorType : 'Error',
    errorCode:
      typeof code === 'string' && /^(?:P\d{4}|E[A-Z_]{2,25})$/.test(code) ? code : undefined,
  }
}

export function createLogger(level: LogLevel = 'info'): Logger {
  const threshold = logLevels.indexOf(level)
  function writer(severity: Level): Logger[Level] {
    if (logLevels.indexOf(severity) < threshold) return () => {}
    return (message, fields = {}) => {
      const metadata: LogFields = {}
      for (const key of allowedFields) {
        const value = fields[key]
        if (typeof value === 'string' || typeof value === 'number') metadata[key] = value
      }
      const stream = severity === 'error' || severity === 'fatal' ? process.stderr : process.stdout
      stream.write(
        JSON.stringify({
          timestamp: new Date().toISOString(),
          level: severity,
          message,
          requestId: requestContext.getStore(),
          ...metadata,
        }) + '\n'
      )
    }
  }
  return {
    trace: writer('trace'),
    debug: writer('debug'),
    http: writer('http'),
    info: writer('info'),
    warn: writer('warn'),
    error: writer('error'),
    fatal: writer('fatal'),
  }
}
