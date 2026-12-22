import { env } from './config/env'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { apiRouter } from './api/route'
import { errors, notFound } from './utils/http'

export const app = express()
app.use(helmet(), cors({ origin: env.origins }), express.json({ limit: '1mb' }))
app.use(apiRouter)
app.use(notFound, errors)
