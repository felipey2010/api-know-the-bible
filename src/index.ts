import { env } from './config/env'
import { app } from './app'
import { disconnectDatabase } from './db'
import { scheduleSessionCleanup } from './api/v1/auth/auth.cleanup'
import { getHealth } from './api/v1/health/health.service'

if (!env.googleClientId) console.warn('Set GOOGLE_CLIENT_ID to enable Google sign-in')
const port = env.port
async function start() {
  await getHealth()
  const server = app.listen(port, env.host, () => console.log('Bible API listening on port', port))
  const cleanup = scheduleSessionCleanup()
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      clearInterval(cleanup)
      server.close(() => void disconnectDatabase())
    })
  }
}

start().catch(async () => {
  console.error('Database unavailable. Check DATABASE_URL and deploy migrations.')
  await disconnectDatabase()
  process.exitCode = 1
})
