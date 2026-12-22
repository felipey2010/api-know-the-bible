import { clearExpiredSessions } from './auth.service'

export function scheduleSessionCleanup() {
  return setInterval(() => {
    clearExpiredSessions().catch(() => console.error('Expired session cleanup failed'))
  }, 3600000).unref()
}
