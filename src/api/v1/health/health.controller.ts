import { successResponse } from '../../../utils/api-response'
import { handle } from '../../../utils/http'
import { getHealth } from './health.service'

export const healthController = handle(async (_req, res) =>
  successResponse(res, 200, 'API is healthy', await getHealth())
)
