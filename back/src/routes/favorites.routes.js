import { Router } from 'express'
import { z } from 'zod'
import { addFavorite, listFavorites, FavoriteAlreadyExistsError, removeFavorite } from '../services/favorites.service.js'
import { getMovieInfo } from '../services/movieInfo.service.js'

const router = Router()

const addFavoriteSchema = z.object({
  tmdbId: z.number().int().positive(),
  type: z.enum(['movie', 'tv']),
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().max(1000).optional(),
})

router.get('/', async (req, res) => {
  try {
    const favorites = await listFavorites(req.userId)
    // Un film à la fois : on ajoute titre + affiche
    const favoritesWithInfo = []
    for (const fav of favorites) {
      favoritesWithInfo.push({ ...fav, ...(await getMovieInfo(fav.tmdbId, fav.type)) })
    }
    return res.status(200).json(favoritesWithInfo)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: { message: 'Erreur serveur', code: 'INTERNAL_ERROR' } })
  }
})

router.post('/', async (req, res) => {
  const parsed = addFavoriteSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: { message: z.prettifyError(parsed.error), code: 'BAD_REQUEST' } })
  }

  try {
    const favorite = await addFavorite(req.userId, parsed.data)
    return res.status(201).json(favorite)
  } catch (err) {
    if (err instanceof FavoriteAlreadyExistsError) {
      return res.status(409).json({ error: { message: err.message, code: 'ALREADY_EXISTS' } }) 
    }
    console.error(err)
    return res.status(500).json({ error: { message: 'Erreur serveur', code: 'INTERNAL_ERROR' } })
  }
})

router.delete('/:id/', async (req, res) => {
  const id = parseInt(req.params.id, 10)
  if (isNaN(id)) {
    return res.status(400).json({ error: { message: 'ID invalide', code: 'BAD_REQUEST' } })
  }

  try {

    const count = await removeFavorite(req.userId, id);
    if (count=== 0) {
      return res.status(404).json({ error: { message: 'Favori non trouvé', code: 'NOT_FOUND' } })
    }
    return res.status(204).end();
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: { message: 'Erreur serveur', code: 'INTERNAL_ERROR' } })
  }
})

export default router
