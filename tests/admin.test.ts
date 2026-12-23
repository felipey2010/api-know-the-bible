import './setup'
import assert from 'node:assert/strict'
import test from 'node:test'
import { randomUUID } from 'node:crypto'
import request from 'supertest'
import { app } from '../src/app'
import { database, prisma } from '../src/config/db'
import { env } from '../src/config/env'
import { logger } from '../src/config/logger'
import { tokens } from '../src/api/v1/auth/auth.utils'

const api = request(app)
const root = '/api/v1/admin'
const access = (token: string) => api.get(root + '/access').auth(token, { type: 'bearer' })
const change = (token: string, id: string, role: string) =>
  api
    .patch(root + '/users/' + id + '/role')
    .auth(token, { type: 'bearer' })
    .send({ role })

test('only an active admin may change a different account role', async (t) => {
  database.configure(env.databaseUrl, logger)
  const ids: string[] = []
  t.after(async () => {
    try {
      await prisma.users.deleteMany({ where: { id: { in: ids } } })
    } finally {
      await database.disconnect()
    }
  })
  async function account(role?: 'ADMIN') {
    const pair = tokens()
    const { id } = await prisma.users.create({
      data: {
        email: randomUUID() + '@example.com',
        nickname: 'Test',
        emailVerifiedAt: new Date(),
        role,
        sessions: { create: pair.data },
      },
    })
    ids.push(id)
    return { id, token: pair.response.access_token }
  }
  const a = await account('ADMIN')
  const b = await account()
  const c = await account()
  await api.get(root + '/access').expect(401)
  await access(b.token).expect(403, {
    success: false,
    code: 'ADMIN_REQUIRED',
    message: 'Administrator access required',
  })
  await change(b.token, b.id, 'ADMIN').expect(403)
  await change(b.token, c.id, 'ADMIN').expect(403)
  await access(a.token).expect(200, {
    success: true,
    message: 'Administrator access',
    data: { id: a.id },
  })
  await change(a.token, a.id.toUpperCase(), 'ADMIN').expect(403)
  await change(a.token, a.id, 'USER').expect(403)
  await change(a.token, 'bad-id', 'ADMIN').expect(400)
  await change(a.token, b.id, 'OWNER').expect(400)
  await change(a.token, randomUUID(), 'ADMIN').expect(404)
  await api
    .patch('/api/v1/auth/me')
    .auth(b.token, { type: 'bearer' })
    .send({ role: 'ADMIN', nickname: 'Test' })
    .expect(400)
  await api
    .post('/api/v1/auth/register')
    .send({ email: 'new@example.com', nickname: 'New', password: 'abcdefgh1234', role: 'ADMIN' })
    .expect(400)
  await api.post('/api/v1/auth/google').send({ id_token: 'test', role: 'ADMIN' }).expect(400)
  await change(a.token, b.id, 'ADMIN').expect(200, {
    success: true,
    message: 'User role updated',
    data: { id: b.id, role: 'ADMIN' },
  })
  await access(b.token).expect(200)
  const me = await api.get('/api/v1/auth/me').auth(b.token, { type: 'bearer' }).expect(200)
  assert.equal(me.body.data.role, 'ADMIN')
  await change(b.token, c.id, 'ADMIN').expect(200)
  await change(a.token, c.id, 'USER').expect(200)
  await change(c.token, b.id, 'USER').expect(403)
  const race = await Promise.all([change(a.token, b.id, 'USER'), change(b.token, a.id, 'USER')])
  assert.deepEqual(race.map((r) => r.status).sort(), [200, 403])
  const remaining = race[0].status === 200 ? a : b
  await api.post('/api/v1/auth/logout').auth(remaining.token, { type: 'bearer' }).expect(200)
  await change(remaining.token, c.id, 'ADMIN').expect(401)
  assert.equal(await prisma.users.count({ where: { id: { in: ids }, role: 'ADMIN' } }), 1)
})
