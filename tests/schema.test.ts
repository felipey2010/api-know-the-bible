import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('Prisma models explicitly map to lowercase snake_case tables', () => {
  const schema = readFileSync('prisma/schema.prisma', 'utf8')
  const tables = new Map<string, string>()
  for (const [, model, body] of schema.matchAll(/^model\s+(\w+)\s*\{([^}]*)\}/gm)) {
    const table = body?.match(/^\s*@@map\("([^"]+)"\)/m)?.[1]
    assert.ok(model && table, model + ' needs a plural @@map table name')
    assert.match(table, /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/)
    tables.set(model, table)
  }
  assert.equal(tables.get('User'), 'users')
  assert.equal(tables.get('Session'), 'sessions')
})
