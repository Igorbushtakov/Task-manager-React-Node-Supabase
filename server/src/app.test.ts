import request from 'supertest'
import { beforeAll, describe, expect, it, vi } from 'vitest'

vi.stubEnv('SUPABASE_URL', 'http://localhost:54321')
vi.stubEnv('SUPABASE_ANON_KEY', 'test-anon-key')

let app: import('express').Express

beforeAll(async () => {
  const { createApp } = await import('./app.js')
  app = createApp()
})

describe('app', () => {
  it('answers the health check without a token', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok' })
  })

  it('rejects API calls without a token', async () => {
    const res = await request(app).get('/api/v1/tasks')
    expect(res.status).toBe(401)
    expect(res.body.message).toBe('Missing access token')
  })

  it('rejects a token that is not a JWT', async () => {
    const res = await request(app).get('/api/v1/tasks').set('Authorization', 'Bearer not-a-jwt')
    expect(res.status).toBe(401)
  })

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/nope')
    expect(res.status).toBe(404)
  })
})
