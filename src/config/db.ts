import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client'

import type { Logger } from '../common/utils/logger'

export let prisma: PrismaClient

let logger: Logger | undefined
let configuredConnectionString: string | undefined

function configure(connectionString: string, configuredLogger: Logger): void {
  if (configuredConnectionString && configuredConnectionString !== connectionString) {
    throw new Error('O banco de dados já foi configurado com outra URL de conexão')
  }
  logger = configuredLogger
  if (configuredConnectionString) return

  configuredConnectionString = connectionString
  const adapter = new PrismaPg({
    connectionString,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
  })
  prisma = new PrismaClient({ adapter })
}

function configuredPrisma(): PrismaClient {
  if (!configuredConnectionString) {
    throw new Error('O banco de dados ainda não foi configurado')
  }
  return prisma
}

async function connect(): Promise<void> {
  const client = configuredPrisma()
  await client.$connect()
  await client.$queryRaw`SELECT 1`
  logger?.info('database.connected')
}

async function disconnect(): Promise<void> {
  if (!configuredConnectionString) return
  await prisma.$disconnect()
  logger?.info('database.disconnected')
}

async function check(): Promise<void> {
  await configuredPrisma().$queryRaw`SELECT 1`
}

export const database = {
  configure,
  connect,
  disconnect,
  check,
}
