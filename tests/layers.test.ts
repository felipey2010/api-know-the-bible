import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, basename } from 'node:path'
import test from 'node:test'
import ts from 'typescript'

const allowed: Record<string, string[]> = {
  app: ['route'],
  gateway: ['route'],
  route: ['controller'],
  controller: ['service'],
  service: ['repository', 'google'],
  repository: ['db'],
}

function layer(path: string) {
  const name = basename(path, '.ts')
  if (name === 'route') return 'gateway'
  return name.split('.').at(-1)!
}

test('HTTP layers only import the next layer, including type-only imports', () => {
  const files = [
    'src/app.ts',
    ...readdirSync('src/api', { recursive: true, encoding: 'utf8' })
      .filter((name) => name.endsWith('.ts'))
      .map((name) => join('src/api', name)),
  ]
  for (const file of files) {
    const permitted = allowed[layer(file)]
    if (!permitted) continue
    const imports = ts.preProcessFile(readFileSync(file, 'utf8'), true, true).importedFiles
    for (const { fileName } of imports) {
      const target = /prisma|^pg$/.test(fileName) ? 'db' : layer(fileName)
      if (target === 'gateway' || target in allowed || ['db', 'google'].includes(target)) {
        assert.ok(
          permitted.includes(target === 'gateway' ? 'route' : target),
          file + ' cannot import ' + fileName
        )
      }
    }
  }
})
