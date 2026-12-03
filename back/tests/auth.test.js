import { describe, it, expect, beforeEach } from 'vitest'
import request from 'supertest'
import app from '../src/app.js'
import { resetDb } from './helpers.js'

const creds = { email: 'a@b.fr', password: 'Abcdefg1' }
beforeEach(resetDb)

describe('auth', () => {
  it('register : 400 si mot de passe faible', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...creds, password: 'abc' })
    expect(res.status).toBe(400)
  })

  it('register : 201 puis 409 si email déjà pris', async () => {
    expect((await request(app).post('/api/auth/register').send(creds)).status).toBe(201)
    expect((await request(app).post('/api/auth/register').send(creds)).status).toBe(409)
  })

  it('login : 200 avec tokens, 401 si mauvais mot de passe', async () => {
    await request(app).post('/api/auth/register').send(creds)
    const ok = await request(app).post('/api/auth/login').send(creds)
    expect(ok.status).toBe(200)
    expect(ok.body.accessToken).toBeDefined()

    const ko = await request(app).post('/api/auth/login').send({ ...creds, password: 'Autre123' })
    expect(ko.status).toBe(401)
  })

  it('me : 401 sans token, 200 avec token', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401)
    await request(app).post('/api/auth/register').send(creds)
    const { body } = await request(app).post('/api/auth/login').send(creds)
    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${body.accessToken}`)
    expect(res.status).toBe(200)
    expect(res.body.email).toBe('a@b.fr')
  })

  it('refresh : nouvelle paire, 401 si token invalide', async () => {
    await request(app).post('/api/auth/register').send(creds)
    const { body } = await request(app).post('/api/auth/login').send(creds)
    const res = await request(app).post('/api/auth/refresh').send({ refreshToken: body.refreshToken })
    expect(res.status).toBe(200)
    expect(res.body.accessToken).toBeDefined()

    const bad = await request(app).post('/api/auth/refresh').send({ refreshToken: 'nimportequoi' })
    expect(bad.status).toBe(401)
  })
})