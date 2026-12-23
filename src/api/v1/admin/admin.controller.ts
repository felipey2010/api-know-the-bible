import type { RequestHandler } from 'express'
import { successResponse } from '../../../utils/api-response'
import { handle } from '../../../utils/http'
import { bearer } from '../auth/auth.utils'
import { authenticateAdmin, updateRole } from './admin.service'

export const requireAdmin: RequestHandler = async (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  try {
    res.locals.admin = await authenticateAdmin(bearer(req))
    next()
  } catch (error) {
    next(error)
  }
}

export const accessController: RequestHandler = (_req, res) => {
  return successResponse(res, 200, 'Administrator access', { id: res.locals.admin.id })
}

export const updateRoleController = handle(async (req, res) => {
  const user = await updateRole(res.locals.admin, req.params.userId!, req.body.role)
  return successResponse(res, 200, 'User role updated', user)
})
