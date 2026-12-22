import { clearExpiredSessions } from './auth.service'
import { logger } from '../../../config/logger'
import { errorFields } from '../../../common/utils/logger'

export function scheduleSessionCleanup() {
  return setInterval(() => {
    clearExpiredSessions().catch((error) =>
      logger.error('sessions.cleanup_failed', errorFields(error))
    )
  }, 3600000).unref()
}
