import { HttpError } from '../../../utils/http'
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import {
  registerController,
  confirmController,
  resendController,
  loginController,
  googleController,
  refreshController,
  logoutController,
  meController,
  updateController,
} from './auth.controller'
import { validation } from './auth.validation'

export const authRouter = Router()
authRouter.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})
const limit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => next(new HttpError(429, 'too_many_requests')),
})

authRouter.post('/register', limit, validation.register, registerController)
authRouter.post('/login', limit, validation.login, loginController)
authRouter.post('/google', limit, validation.google, googleController)
authRouter.post('/refresh', limit, validation.refresh, refreshController)
authRouter.post('/logout', logoutController)
authRouter.get('/me', meController)
authRouter.patch('/me', validation.update, updateController)

authRouter.post('/email-verification/confirm', limit, validation.confirm, confirmController)
authRouter.post('/email-verification/resend', limit, validation.resend, resendController)
