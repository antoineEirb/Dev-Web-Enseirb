// Appels vers les routes films du back (/movies/search et /movies/popular).
// Ces routes ne sont pas sous /api et sont publiques : on n'utilise donc
// ni l'URL de base de api.js ni le token.
const MOVIES_URL = import.meta.env.VITE_BACKEND_URL ?? "http://localhost:3000"

// Taille d'affiche TMDB (w185, w342, w500, w780, original...)
const POSTER_BASE_URL = "https://image.tmdb.org/t/p/w342"

// Taille des photos du casting
const PROFILE_BASE_URL = "https://image.tmdb.org/t/p/w185"

// Genres TMDB (les listes ne renvoient que des ids)
export const GENRES = {
    28: "Action", 12: "Aventure", 16: "Animation", 35: "Comédie", 80: "Crime",
    99: "Documentaire", 18: "Drame", 10751: "Familial", 14: "Fantastique",
    36: "Histoire", 27: "Horreur", 10402: "Musique", 9648: "Mystère",
    10749: "Romance", 878: "Science-fiction", 10770: "Téléfilm",
    53: "Thriller", 10752: "Guerre", 37: "Western",
}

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
        // Affiché seulement s'il diffère du titre français
        originalTitle:
            movie.original_title && movie.original_title !== movie.title
                ? movie.original_title
                : null,
        description: movie.overview,
        releaseYear: movie.release_date ? movie.release_date.slice(0, 4) : null,
        genres: (movie.genre_ids ?? []).map((id) => GENRES[id]).filter(Boolean),
        voteCount: movie.vote_count ?? 0,
        // Pas de votes = pas de note à afficher (TMDB renvoie 0)
        tmdbRating: movie.vote_count > 0 ? movie.vote_average : null,
        userRating: null,
        userComment: "",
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

export async function discoverMovies(genres, page = 1, { signal } = {}) {
    return toResult(await get("/movies/discover", {
        genres: genres.join(","),
        page,
    }, signal))
}

export async function searchMovies(q, page = 1, { signal } = {}) {
    return toResult(await get("/movies/search", { q, page }, signal))
}

// Détails d'un film (durée, budget, casting...), chargés à l'ouverture de la grande carte.
// TMDB renvoie 0 quand une valeur est inconnue : on la remplace par null.
function toDetails(d) {
    const crew = d.credits?.crew ?? []
    const cast = d.credits?.cast ?? []
    return {
        tagline: d.tagline || null,
        runtime: d.runtime > 0 ? d.runtime : null, // en minutes
        budget: d.budget > 0 ? d.budget : null, // en dollars
        revenue: d.revenue > 0 ? d.revenue : null, // en dollars
        genres: (d.genres ?? []).map((g) => g.name),
        directors: crew.filter((c) => c.job === "Director").map((c) => c.name),
        cast: cast.slice(0, 10).map((c) => ({
            id: c.id,
            name: c.name,
            character: c.character || null,
            photo: c.profile_path ? `${PROFILE_BASE_URL}${c.profile_path}` : null,
        })),
    }
}

export async function getMovieDetails(id, { signal } = {}) {
    return toDetails(await get(`/movies/${id}`, {}, signal))
}