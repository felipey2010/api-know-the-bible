import { Router } from 'express'
import { authRouter } from './auth/auth.route'
import { adminRouter } from './admin/admin.route'

export const v1Router = Router()
v1Router.use('/auth', authRouter)
v1Router.use('/admin', adminRouter)
