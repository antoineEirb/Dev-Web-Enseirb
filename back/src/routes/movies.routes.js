import { Router } from 'express'
import searchContent, { getMovieDetails, getPopularMovies, discoverMovies, TmdbError } from '../tmdb.js'

const router = Router()

// Erreur côté TMDB : 502 (passerelle). Autre erreur : 500.
function sendMoviesError(err, res) {
    console.error(err)
    const status = err instanceof TmdbError ? 502 : 500
    return res.status(status).json({ error: 'Impossible de récupérer les films' })
}

// Numéro de page demandé (1 par défaut, TMDB accepte de 1 à 500).
// Renvoie null si la valeur est invalide.
function parsePage(value) {
    const page = Number.parseInt(value ?? '1', 10)
    return Number.isInteger(page) && page >= 1 && page <= 500 ? page : null
}

// GET /movies/search?q=matrix&page=2 (page optionnelle)
router.get('/search', async (req, res) => {
    const q = req.query.q
    if (typeof q !== 'string' || !q.trim()) {
        return res.status(400).json({ error: 'Paramètre q requis' })
    }

    const page = parsePage(req.query.page)
    if (page === null) {
        return res.status(400).json({ error: 'Paramètre page invalide (1 à 500)' })
    }

    try {
        const results = await searchContent(q.trim(), page)
        return res.status(200).json(results)
    } catch (err) {
        return sendMoviesError(err, res)
    }
})

// GET /movies/popular?page=2 (page optionnelle)
router.get('/popular', async (req, res) => {
    const page = parsePage(req.query.page)
    if (page === null) {
        return res.status(400).json({ error: 'Paramètre page invalide (1 à 500)' })
    }

    try {
        const results = await getPopularMovies(page)
        return res.status(200).json(results)
    } catch (err) {
        return sendMoviesError(err, res)
    }
})

// GET /movies/discover?genres=28,12&page=1
router.get('/discover', async (req, res) => {
    const genres = req.query.genres

    if (typeof genres !== 'string' || !genres.trim()) {
        return res.status(400).json({ error: 'Paramètre genres requis' })
    }

    const page = parsePage(req.query.page)

    if (page === null) {
        return res.status(400).json({ error: 'Paramètre page invalide (1 à 500)' })
    }

    try {
        const results = await discoverMovies(genres.trim(), page)
        return res.status(200).json(results)
    } catch (err) {
        return sendMoviesError(err, res)
    }
})

// GET /movies/603 : détails d'un film (durée, budget, casting...)
router.get('/:id', async (req, res) => {
    const id = Number.parseInt(req.params.id, 10)
    if (!Number.isInteger(id) || id < 1 || String(id) !== req.params.id) {
        return res.status(400).json({ error: 'Identifiant de film invalide' })
    }

    try {
        const movie = await getMovieDetails(id)
        return res.status(200).json(movie)
    } catch (err) {
        // Film inexistant côté TMDB
        if (err instanceof TmdbError && err.status === 404) {
            return res.status(404).json({ error: 'Film introuvable' })
        }
        return sendMoviesError(err, res)
    }
})

export default router