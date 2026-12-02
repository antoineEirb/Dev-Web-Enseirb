import { Router } from 'express'
import { prisma } from '../db.js'

const router = Router()

// Taille de l'affiche TMDB (petite vignette)
const POSTER_BASE_URL = 'https://image.tmdb.org/t/p/w185'

// Infos déjà trouvées, gardées en mémoire pour ne pas redemander à TMDB (clé : "movie-603")
const movieInfos = new Map()

// Demande à TMDB le titre et l'affiche d'un film ou d'une série.
// En cas de problème, renvoie { title: null, poster: null }.
async function getMovieInfo(tmdbId, type) {
  const cacheKey = `${type}-${tmdbId}`
  if (movieInfos.has(cacheKey)) return movieInfos.get(cacheKey)

  const key = process.env.TMDB_API_KEY
  // Clé courte (v3) -> paramètre api_key ; long jeton d'accès (v4) -> en-tête Bearer
  const isToken = key && key.length > 40
  const url = `https://api.themoviedb.org/3/${type}/${tmdbId}?language=fr-FR${isToken ? '' : `&api_key=${key}`}`
  try {
    const res = await fetch(url, { headers: isToken ? { Authorization: `Bearer ${key}` } : {} })
    if (!res.ok) return { title: null, poster: null }
    const data = await res.json()
    const info = {
      title: data.title ?? data.name ?? null, // films : title, séries : name
      poster: data.poster_path ? `${POSTER_BASE_URL}${data.poster_path}` : null,
    }
    if (info.title) movieInfos.set(cacheKey, info)
    return info
  } catch {
    return { title: null, poster: null }
  }
}

// GET /api/me/log : historique des actions de l'utilisateur connecté, avec titre et affiche
router.get('/', async (req, res) => {
  try {
    const logs = await prisma.log.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    })
    // Un film à la fois (en parallèle, certaines requêtes TMDB échouaient)
    const logsWithInfo = []
    for (const log of logs) {
      logsWithInfo.push({ ...log, ...(await getMovieInfo(log.tmdbId, log.type)) })
    }
    return res.status(200).json(logsWithInfo)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: { message: 'Erreur serveur', code: 'INTERNAL_ERROR' } })
  }
})

export default router
