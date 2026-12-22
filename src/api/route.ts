import { Router } from 'express'
import { healthRouter } from './v1/health/health.route'
import { v1Router } from './v1/route'

export const apiRouter = Router()
apiRouter.use('/healthz', healthRouter)
apiRouter.use('/api/v1', v1Router)
