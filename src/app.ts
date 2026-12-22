import { env } from './config/env'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { apiRouter } from './api/route'
import { httpLogger } from './config/http-logger'
import { errors, notFound } from './utils/http'

export const app = express()
app.use(
  httpLogger,
  helmet(),
  cors({ origin: env.origins, exposedHeaders: ['X-Request-Id'] }),
  express.json({ limit: '1mb' })
)
app.use(apiRouter)
app.use(notFound, errors)
