import { randomInt } from 'node:crypto'
import bcrypt from 'bcrypt'

export function generateCode() {
  return randomInt(1000000).toString().padStart(6, '0')
}
export const hashCode = (code: string) => bcrypt.hash(code, 10)
export const matchesCode = (code: string, hash: string) => bcrypt.compare(code, hash)
