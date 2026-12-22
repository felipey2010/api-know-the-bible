import { env } from './config/env'
import { app } from './app'
import { database } from './config/db'
import { logger } from './config/logger'
import { errorFields } from './common/utils/logger'
import { once } from 'node:events'
import { scheduleSessionCleanup } from './api/v1/auth/auth.cleanup'
import { getHealth } from './api/v1/health/health.service'

if (!env.googleClientId) logger.warn('google.not_configured')
const port = env.port

async function start() {
  database.configure(env.databaseUrl, logger)
  await database.connect()
  await getHealth()
  const server = app.listen(port, env.host)
  await once(server, 'listening')
  logger.info('server.listening', { port })
  const cleanup = scheduleSessionCleanup()
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      logger.info('server.stopping', { signal })
      clearInterval(cleanup)
      server.close(() => void disconnect())
    })
  }
}

async function disconnect() {
  try {
    await database.disconnect()
  } catch (error) {
    logger.error('database.disconnect_failed', errorFields(error))
    process.exitCode = 1
  }
}

start().catch(async (error) => {
  logger.fatal('server.start_failed', errorFields(error))
  await disconnect()
  process.exitCode = 1
})
