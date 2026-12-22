import { createLogger } from '../common/utils/logger'
import { env } from './env'

export const logger = createLogger(env.logLevel)
