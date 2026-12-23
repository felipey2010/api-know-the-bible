import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('Prisma models use the plural snake_case table names directly', () => {
  const schema = readFileSync('prisma/schema.prisma', 'utf8')
  const tables = ['sessions', 'users']
  const models = Array.from(schema.matchAll(/^model\s+(\w+)\s*\{/gm), (match) => match[1]!)
  assert.deepEqual(models.sort(), tables)
  for (const name of models) assert.match(name, /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/)
  assert.doesNotMatch(schema, /^\s*@@map\s*\(/m)
})
