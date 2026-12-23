import { prisma } from '../../../config/db'
import type { AdminSession, Role } from './admin.types'

export async function changeUserRole(admin: AdminSession, userId: string, role: Role) {
  return prisma.$transaction(async (tx) => {
    // Lock in a consistent order so two admins cannot simultaneously demote each other.
    const users = await tx.$queryRaw<{ id: string; role: Role }[]>`
   SELECT id, role FROM users
   WHERE id IN (${admin.id}::uuid, ${userId}::uuid)
   ORDER BY id FOR UPDATE
 `
    const actor = users.find((user) => user.id === admin.id)
    if (actor?.role !== 'ADMIN' || actor.id === userId) return 'forbidden' as const
    if (users.length !== 2) return null
    const now = new Date()
    const session = await tx.sessions.findUnique({
      where: {
        userId: admin.id,
        accessHash: admin.accessHash,
        accessUntil: { gt: now },
        expiresAt: { gt: now },
      },
      select: { id: true },
    })
    if (!session) return 'forbidden' as const
    return tx.users.update({
      where: { id: userId },
      data: { role },
      select: { id: true, role: true },
    })
  })
}
