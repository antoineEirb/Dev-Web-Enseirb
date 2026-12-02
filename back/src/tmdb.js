import 'dotenv/config'

// Erreur renvoyée quand TMDB répond avec un statut d'erreur
export class TmdbError extends Error {
    constructor(message, status) {
        super(message)
        this.name = 'TmdbError'
        this.status = status
    }
}

// Appel générique à l'API TMDB : ajoute l'authentification, encode les paramètres et lève une TmdbError si TMDB répond par une erreur.
async function tmdbFetch(path, params = {}) {
    const apiKey = process.env.TMDB_API_KEY
    if (!apiKey) {
        throw new TmdbError('TMDB_API_KEY manquante dans le .env', 500)
    }

    const query = new URLSearchParams(params) // URLSearchParams encode correctement les espaces et les accents

    const res = await fetch(`https://api.themoviedb.org/3${path}?${query}`, {
        method: 'GET',
        headers: {
            accept: 'application/json',
            Authorization: 'Bearer ' + apiKey,
        },
    })

    if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new TmdbError(body.status_message || `Erreur TMDB (${res.status})`, res.status)
    }

    return res.json()
}

// Recherche de films par mots-clés (20 résultats par page)
export default function searchContent(keywords, page = 1) {
    return tmdbFetch('/search/movie', {
        include_adult: 'false',
        language: 'fr-FR',
        page: String(page),
        query: keywords,
    })
}

// Films populaires du moment (20 résultats par page)
export function getPopularMovies(page = 1) {
    return tmdbFetch('/movie/popular', {
        language: 'fr-FR',
        page: String(page),
    })
}

// Recherche de films selon plusieurs genres (20 résultats par page)
export function discoverMovies(genres, page = 1) {
    return tmdbFetch('/discover/movie', {
        language: 'fr-FR',
        page: String(page),
        with_genres: genres,
    })
}

// Détails d'un film : durée, budget, recettes, genres, casting et équipe (credits)
export function getMovieDetails(id) {
    return tmdbFetch(`/movie/${id}`, {
        language: 'fr-FR',
        append_to_response: 'credits',
    })
}