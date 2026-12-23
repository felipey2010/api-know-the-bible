import { prisma } from '../../../config/db'

export async function checkStorage() {
  await prisma.users.findFirst({ select: { id: true } })
  await prisma.sessions.findFirst({ select: { id: true } })
}
