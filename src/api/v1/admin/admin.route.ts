import { Router } from 'express'
import { accessController, requireAdmin, updateRoleController } from './admin.controller'
import { validateRole, validateUserId } from './admin.validation'

export const adminRouter = Router()

// Every route registered below requires an active administrator session.
adminRouter.use(requireAdmin)
adminRouter.get('/access', accessController)
adminRouter.patch('/users/:userId/role', validateUserId, validateRole, updateRoleController)
