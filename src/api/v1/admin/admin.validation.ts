import type { RequestHandler } from 'express'
import Joi from 'joi'
import { HttpError, validate } from '../../../utils/http'

const userId = Joi.string().lowercase().guid({ separator: '-' }).length(36).required()
export const validateUserId: RequestHandler = (req, _res, next) => {
  const { value, error } = userId.validate(req.params.userId)
  if (error) return next(new HttpError(400, 'invalid_request'))
  req.params.userId = value
  next()
}
export const validateRole = validate({ role: Joi.string().valid('USER', 'ADMIN').required() })
