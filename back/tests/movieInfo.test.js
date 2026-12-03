import { it, expect, vi } from 'vitest'
import { getMovieInfo } from '../src/services/movieInfo.service.js'

it('transforme la réponse TMDB et utilise le cache', async () => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      title: 'Matrix', original_title: 'The Matrix', poster_path: '/a.jpg',
      release_date: '1999-03-31', genres: [{ id: 28, name: 'Action' }],
      vote_count: 10, vote_average: 8.1,
    }),
  })
  vi.stubGlobal('fetch', fetchMock)

  const info = await getMovieInfo(603, 'movie')
  expect(info.releaseYear).toBe('1999')
  expect(info.originalTitle).toBe('The Matrix')
  expect(info.genreIds).toEqual([28])

  await getMovieInfo(603, 'movie')
  expect(fetchMock).toHaveBeenCalledTimes(1) // 2e appel servi par le cache
})

it('ne met pas en cache une erreur TMDB', async () => {
  const fetchMock = vi.fn().mockResolvedValue({ ok: false })
  vi.stubGlobal('fetch', fetchMock)

  expect((await getMovieInfo(999, 'movie')).title).toBeNull()
  await getMovieInfo(999, 'movie')
  expect(fetchMock).toHaveBeenCalledTimes(2)
})