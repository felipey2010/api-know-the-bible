import './setup'
import assert from 'node:assert/strict'
import test from 'node:test'
import express from 'express'
import request from 'supertest'
import { createLogger, errorFields, requestContext } from '../src/common/utils/logger'
import { createHttpLogger } from '../src/config/http-logger'
import { loadEnv } from '../src/config/env'

test('JSON logs filter severity, separate errors and exclude unapproved fields', (t) => {
  const output: string[] = []
  const errors: string[] = []
  t.mock.method(process.stdout, 'write', (line: string) => output.push(line))
  t.mock.method(process.stderr, 'write', (line: string) => errors.push(line))
  const log = createLogger('info')
  log.http('filtered')
  const fields = { provider: 'SMTP', password: 'hidden', email: 'private', code: '123456' }
  log.info('email.accepted', fields)
  log.error('request.failed', errorFields(new Error('hidden')))
  createLogger('silent').fatal('filtered')
  assert.equal(output.length, 1)
  assert.equal(errors.length, 1)
  const record = JSON.parse(output[0]!)
  assert.equal(record.level, 'info')
  assert.equal(record.provider, 'SMTP')
  assert.ok(Date.parse(record.timestamp))
  assert.equal(JSON.parse(errors[0]!).errorType, 'Error')
  assert.doesNotMatch([...output, ...errors].join(''), /hidden|private|123456|filtered/)
})

test('HTTP logs correlate concurrent requests and only record the route template', async (t) => {
  const logger = createLogger('silent')
  const http = t.mock.method(logger, 'http')
  const warn = t.mock.method(logger, 'warn')
  const app = express()
  app.use(createHttpLogger(logger), express.json())
  app.post('/verify/:id', async (_req, res) => {
    await new Promise((resolve) => setImmediate(resolve))
    res.json({ id: requestContext.getStore() })
  })
  const api = request(app)
  const results = await Promise.all(
    [1, 2].map((i) =>
      api
        .post('/verify/private' + i + '?token=secret')
        .set('Authorization', 'Bearer hidden')
        .send({ password: 'private', code: '123456' })
    )
  )
  const ids = results.map((r) => r.headers['x-request-id'])
  assert.equal(new Set(ids).size, 2)
  for (const result of results) assert.equal(result.body.id, result.headers['x-request-id'])
  assert.equal(http.mock.callCount(), 2)
  assert.equal(http.mock.calls[0]?.arguments[1]?.route, '/verify/:id')
  await api.get('/unknown/secret').expect(404)
  assert.equal(warn.mock.calls[0]?.arguments[1]?.status, 404)
  const calls = [...http.mock.calls, ...warn.mock.calls].map((call) => call.arguments)
  assert.doesNotMatch(JSON.stringify(calls), /secret|hidden|private|123456/)
})

test('environment rejects unknown log levels', () => {
  assert.throws(() => loadEnv({ ...process.env, LOG_LEVEL: 'invalid' }), /LOG_LEVEL/)
})
