import { checkStorage } from './health.repository'

export async function getHealth() {
  await checkStorage()
  return { status: 'ok' }
}
