import { prisma } from '../../../db'

export async function checkStorage() {
  await prisma.user.findFirst({ select: { id: true } })
  await prisma.session.findFirst({ select: { id: true } })
}
