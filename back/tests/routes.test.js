import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from 'supertest'
import jwt from 'jsonwebtoken'

vi.mock('../src/tmdb.js', () => {
  class TmdbError extends Error {
    constructor(message, status) { super(message); this.status = status }
  }
  return {
    TmdbError,
    default: vi.fn().mockResolvedValue({ results: [] }),
    getPopularMovies: vi.fn().mockResolvedValue({ results: [] }),
    discoverMovies: vi.fn().mockResolvedValue({ results: [] }),
    getMovieDetails: vi.fn().mockRejectedValue(new TmdbError('nope', 404)),
  }
})

vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
  ok: true,
  json: async () => ({ title: 'Matrix', poster_path: null }),
}))

import app from '../src/app.js'
import { prisma } from '../src/db.js'
import { resetDb } from './helpers.js'

let auth
beforeEach(async () => {
  await resetDb()
  const user = await prisma.user.create({ data: { email: 'a@b.fr', passwordHash: 'x' } })
  const token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET)
  auth = { Authorization: `Bearer ${token}` }
})

// Les logs sont écrits après la réponse (événement "finish") : on attend qu'ils apparaissent
const waitForLogs = (n) =>
  vi.waitFor(async () => expect(await prisma.log.count()).toBe(n))

describe('/me/favorites', () => {
  it('401 sans token', async () => {
    expect((await request(app).get('/me/favorites')).status).toBe(401)
  })

  it('400 si body invalide', async () => {
    const res = await request(app).post('/me/favorites').set(auth).send({ tmdbId: 'x' })
    expect(res.status).toBe(400)
  })

  it('POST 201 + log, puis 409 en doublon', async () => {
    const body = { tmdbId: 603, type: 'movie' }
    expect((await request(app).post('/me/favorites').set(auth).send(body)).status).toBe(201)
    await waitForLogs(1)
    expect((await request(app).post('/me/favorites').set(auth).send(body)).status).toBe(409)
  })

  it('GET renvoie les favoris avec le titre', async () => {
    await request(app).post('/me/favorites').set(auth).send({ tmdbId: 603, type: 'movie' })
    const res = await request(app).get('/me/favorites').set(auth)
    expect(res.status).toBe(200)
    expect(res.body[0].title).toBe('Matrix')
  })

  it('DELETE : 400 id invalide, 404 inconnu, 204 + log', async () => {
    expect((await request(app).delete('/me/favorites/abc').set(auth)).status).toBe(400)
    expect((await request(app).delete('/me/favorites/9999').set(auth)).status).toBe(404)

    const created = await request(app).post('/me/favorites').set(auth).send({ tmdbId: 603, type: 'movie' })
    await waitForLogs(1)
    expect((await request(app).delete(`/me/favorites/${created.body.id}`).set(auth)).status).toBe(204)
    await waitForLogs(2)
  })
})

describe('/me/views', () => {
  it('POST 201, PATCH rating/commentaire/watched, GET, DELETE', async () => {
    const created = await request(app).post('/me/views').set(auth)
      .send({ tmdbId: 603, type: 'movie', rating: 4, comment: 'Top' })
    expect(created.status).toBe(201)
    await waitForLogs(1)
    const id = created.body.id

    expect((await request(app).patch(`/me/views/${id}`).set(auth).send({ rating: 5 })).status).toBe(204)
    expect((await request(app).patch(`/me/views/${id}`).set(auth).send({ comment: 'Génial' })).status).toBe(204)
    expect((await request(app).patch(`/me/views/${id}`).set(auth).send({ watched: false })).status).toBe(204)
    await waitForLogs(4)

    expect((await request(app).get('/me/views').set(auth)).body).toHaveLength(1)
    expect((await request(app).delete(`/me/views/${id}`).set(auth)).status).toBe(204)
  })

  it('400 si note hors limites, 404 si vu inconnu', async () => {
    const bad = await request(app).post('/me/views').set(auth).send({ tmdbId: 1, type: 'movie', rating: 9 })
    expect(bad.status).toBe(400)
    expect((await request(app).patch('/me/views/9999').set(auth).send({ rating: 3 })).status).toBe(404)
  })
})

describe('/api/me/log', () => {
  it("renvoie l'historique avec le titre", async () => {
    await request(app).post('/me/favorites').set(auth).send({ tmdbId: 603, type: 'movie' })
    await waitForLogs(1)
    const res = await request(app).get('/api/me/log').set(auth)
    expect(res.status).toBe(200)
    expect(res.body[0].action).toBe('FAVORITE_ADDED')
    expect(res.body[0].title).toBe('Matrix')
  })
})

describe('/movies', () => {
  it('search : 400 sans q, 200 avec q', async () => {
    expect((await request(app).get('/movies/search')).status).toBe(400)
    expect((await request(app).get('/movies/search?q=matrix')).status).toBe(200)
  })

  it('popular : 400 si page invalide, 200 sinon', async () => {
    expect((await request(app).get('/movies/popular?page=999')).status).toBe(400)
    expect((await request(app).get('/movies/popular')).status).toBe(200)
  })

  it('discover : 400 sans genres, 200 avec', async () => {
    expect((await request(app).get('/movies/discover')).status).toBe(400)
    expect((await request(app).get('/movies/discover?genres=28,12')).status).toBe(200)
  })

  it('détails : 400 id invalide, 404 film inexistant', async () => {
    expect((await request(app).get('/movies/abc')).status).toBe(400)
    expect((await request(app).get('/movies/1')).status).toBe(404)
  })
})