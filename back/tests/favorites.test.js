import { describe, it, expect, beforeEach } from 'vitest'
import { prisma } from '../src/db.js'
import {
  addFavorite, listFavorites, removeFavorite, FavoriteAlreadyExistsError,
} from '../src/services/favorites.service.js'
import { resetDb } from './helpers.js'

let user
beforeEach(async () => {
  await resetDb()
  user = await prisma.user.create({ data: { email: 'a@b.fr', passwordHash: 'x' } })
})

describe('favorites.service', () => {
  it('ajoute et liste un favori', async () => {
    await addFavorite(user.id, { tmdbId: 603, type: 'movie' })
    const list = await listFavorites(user.id)
    expect(list).toHaveLength(1)
    expect(list[0].tmdbId).toBe(603)
  })

  it('refuse un doublon', async () => {
    await addFavorite(user.id, { tmdbId: 603, type: 'movie' })
    await expect(addFavorite(user.id, { tmdbId: 603, type: 'movie' }))
      .rejects.toBeInstanceOf(FavoriteAlreadyExistsError)
  })

  it('supprime uniquement ses propres favoris', async () => {
    const fav = await addFavorite(user.id, { tmdbId: 603, type: 'movie' })
    expect(await removeFavorite(user.id + 999, fav.id)).toBe(0)
    expect(await removeFavorite(user.id, fav.id)).toBe(1)
  })
})