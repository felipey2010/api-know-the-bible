import { HttpError } from '../../../utils/http'
import { findActiveSession } from '../auth/auth.repository'
import { hashToken, unauthorized } from '../auth/auth.utils'
import { changeUserRole } from './admin.repository'
import type { AdminSession, Role } from './admin.types'

export async function authenticateAdmin(token: string): Promise<AdminSession> {
  const accessHash = hashToken(token)
  const session = await findActiveSession(accessHash)
  if (!session) throw unauthorized()
  if (session.user.role !== 'ADMIN') throw new HttpError(403, 'admin_required')
  return { id: session.user.id, accessHash }
}

export async function updateRole(admin: AdminSession, userId: string, role: Role) {
  if (admin.id === userId) throw new HttpError(403, 'self_role_change')
  const result = await changeUserRole(admin, userId, role)
  if (result === 'forbidden') throw new HttpError(403, 'admin_required')
  if (!result) throw new HttpError(404, 'user_not_found')
  return result
}
