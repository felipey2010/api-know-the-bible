import { successResponse } from '../../../utils/api-response'
import { handle } from '../../../utils/http'
import {
  confirmVerification,
  resendVerification,
  register,
  login,
  google,
  refresh,
  logout,
  me,
  update,
} from './auth.service'
import { bearer } from './auth.utils'

export const registerController = handle(async (req, res) =>
  successResponse(res, 201, 'Verification code sent', await register(req.body))
)

export const loginController = handle(async (req, res) =>
  successResponse(res, 200, 'Authentication successful', await login(req.body))
)

export const googleController = handle(async (req, res) => {
  const { created, ...session } = await google(req.body)
  return created
    ? successResponse(res, 201, 'Account created with Google', session)
    : successResponse(res, 200, 'Authentication successful', session)
})

export const refreshController = handle(async (req, res) =>
  successResponse(res, 200, 'Session refreshed', await refresh(req.body.refresh_token))
)

export const logoutController = handle(async (req, res) => {
  await logout(bearer(req))
  return successResponse(res, 200, 'Session ended')
})

export const meController = handle(async (req, res) =>
  successResponse(res, 200, 'Authenticated account', await me(bearer(req)))
)

export const updateController = handle(async (req, res) =>
  successResponse(res, 200, 'Profile updated', await update(bearer(req), req.body))
)

export const resendController = handle(async (req, res) => {
  await resendVerification(req.body.email)
  return successResponse(res, 200, 'If verification is pending, a code will be sent')
})
export const confirmController = handle(async (req, res) => {
  await confirmVerification(req.body.email, req.body.code)
  return successResponse(res, 200, 'Email verified')
})
