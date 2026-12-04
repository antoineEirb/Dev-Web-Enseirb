import { Router } from 'express'
import { z } from 'zod'
import { addView, listViews, ViewAlreadyExistsError, removeView, updateView } from '../services/views.service.js'
import { getMovieInfo } from '../services/movieInfo.service.js'

const router = Router()

const addViewSchema = z.object({
  tmdbId: z.number().int().positive(),
  type: z.enum(['movie', 'tv']),
  rating: z.number().int().min(1).max(5).optional(),
  comment: z.string().max(1000).optional(),
})

const updateViewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional().nullable(),
  comment: z.string().max(1000).optional().nullable(),
  watched: z.boolean().optional(),
})

router.get('/', async (req, res) => {
  try {
    const views = await listViews(req.userId)
    // Comme pour les favoris : on ajoute titre, affiche, genres... (un film à la fois)
    const viewsWithInfo = []
    for (const view of views) {
      viewsWithInfo.push({ ...view, ...(await getMovieInfo(view.tmdbId, view.type)) })
    }
    return res.status(200).json(viewsWithInfo)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: { message: 'Erreur serveur', code: 'INTERNAL_ERROR' } })
  }
})

router.post('/', async (req, res) => {
  const parsed = addViewSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: { message: z.prettifyError(parsed.error), code: 'BAD_REQUEST' } })
  }

  try {
    const view = await addView(req.userId, parsed.data)
    return res.status(201).json(view)
  } catch (err) {
    if (err instanceof ViewAlreadyExistsError) {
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

    const count = await removeView(req.userId, id);
    if (count=== 0) {
      return res.status(404).json({ error: { message: 'Vu non trouvé', code: 'NOT_FOUND' } })
    }
    return res.status(204).end();
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: { message: 'Erreur serveur', code: 'INTERNAL_ERROR' } })
  }
})


router.patch('/:id/', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    return res.status(400).json({ error: { message: 'ID invalide', code: 'BAD_REQUEST' } });
  }

  const parsed = updateViewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: { message: z.prettifyError(parsed.error), code: 'BAD_REQUEST' } })
  }

  try {

    const count = await updateView(req.userId, id, parsed.data);
    if (count === 0) {
        return res.status(404).json({ error: { message: 'Vu non trouvé', code: 'NOT_FOUND' } });
    }
    return res.status(204).end();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: { message: 'Erreur serveur', code: 'INTERNAL_ERROR' } });
  }

})


export default router
