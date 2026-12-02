import { Router } from 'express'
import { prisma } from '../db.js'

const router = Router()

// Titres déjà trouvés, gardés en mémoire pour ne pas redemander à TMDB (clé : "movie-603")
const titles = new Map()

// Demande à TMDB le titre d'un film ou d'une série. Renvoie null en cas de problème.
async function getTitle(tmdbId, type) {
  const cacheKey = `${type}-${tmdbId}`
  if (titles.has(cacheKey)) return titles.get(cacheKey)

  const key = process.env.TMDB_API_KEY
  // Clé courte (v3) -> paramètre api_key ; long jeton d'accès (v4) -> en-tête Bearer
  const isToken = key && key.length > 40
  const url = `https://api.themoviedb.org/3/${type}/${tmdbId}?language=fr-FR${isToken ? '' : `&api_key=${key}`}`
  try {
    const res = await fetch(url, { headers: isToken ? { Authorization: `Bearer ${key}` } : {} })
    if (!res.ok) return null
    const data = await res.json()
    const title = data.title ?? data.name ?? null // films : title, séries : name
    if (title) titles.set(cacheKey, title)
    return title
  } catch {
    return null
  }
}

// GET /api/me/log : historique des actions de l'utilisateur connecté, avec le titre
router.get('/', async (req, res) => {
  try {
    const logs = await prisma.log.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    })
    // Un titre à la fois (en parallèle, certaines requêtes TMDB échouaient)
    const logsWithTitle = []
    for (const log of logs) {
      logsWithTitle.push({ ...log, title: await getTitle(log.tmdbId, log.type) })
    }
    return res.status(200).json(logsWithTitle)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: { message: 'Erreur serveur', code: 'INTERNAL_ERROR' } })
  }
})

export default router
