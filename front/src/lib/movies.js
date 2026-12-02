// Appels vers les routes films du back (/movies/search et /movies/popular).
// Ces routes ne sont pas sous /api et sont publiques : on n'utilise donc
// ni l'URL de base de api.js ni le token.
const MOVIES_URL = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3000"

// Taille d'affiche TMDB (w185, w342, w500, w780, original...)
const POSTER_BASE_URL = "https://image.tmdb.org/t/p/w342"

async function get(path, params, signal) {
    let res
    try {
        res = await fetch(`${MOVIES_URL}${path}?${new URLSearchParams(params)}`, { signal })
    } catch (err) {
        if (err.name === "AbortError") throw err
        throw new Error("Impossible de joindre le serveur")
    }

    const data = await res.json().catch(() => null)
    if (!res.ok) {
        throw new Error(data?.error ?? "Une erreur est survenue")
    }
    return data
}

// Convertit un film TMDB vers les props de <MovieCard />.
// userRating, watched et favorite viendront de ta base plus tard.
function toMovie(movie) {
    return {
        id: movie.id,
        poster: movie.poster_path ? `${POSTER_BASE_URL}${movie.poster_path}` : null,
        title: movie.title,
        description: movie.overview,
        // Pas de votes = pas de note à afficher (TMDB renvoie 0)
        tmdbRating: movie.vote_count > 0 ? movie.vote_average : null,
        userRating: null,
        watched: false,
        favorite: false,
    }
}

function toResult(data) {
    return {
        movies: data.results.map(toMovie),
        page: data.page,
        totalPages: data.total_pages,
    }
}

export async function getPopularMovies(page = 1, { signal } = {}) {
    return toResult(await get("/movies/popular", { page }, signal))
}

export async function searchMovies(q, page = 1, { signal } = {}) {
    return toResult(await get("/movies/search", { q, page }, signal))
}