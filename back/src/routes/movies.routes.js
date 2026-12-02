import { Router } from 'express'
import searchContent, { getPopularMovies, TmdbError } from '../tmdb.js'

const router = Router()

// Erreur côté TMDB : 502 (passerelle). Autre erreur : 500.
function sendMoviesError(err, res) {
    console.error(err)
    const status = err instanceof TmdbError ? 502 : 500
    return res.status(status).json({ error: 'Impossible de récupérer les films' })
}

// GET /movies/search?q=matrix
router.get('/search', async (req, res) => {
    const q = req.query.q
    if (typeof q !== 'string' || !q.trim()) {
        return res.status(400).json({ error: 'Paramètre q requis' })
    }

    try {
        const results = await searchContent(q.trim())
        return res.status(200).json(results)
    } catch (err) {
        return sendMoviesError(err, res)
    }
})

// GET /movies/popular?page=2 (page optionnelle, TMDB accepte de 1 à 500)
router.get('/popular', async (req, res) => {
    const page = Number.parseInt(req.query.page ?? '1', 10)
    if (!Number.isInteger(page) || page < 1 || page > 500) {
        return res.status(400).json({ error: 'Paramètre page invalide (1 à 500)' })
    }

    try {
        const results = await getPopularMovies(page)
        return res.status(200).json(results)
    } catch (err) {
        return sendMoviesError(err, res)
    }
})

export default router