// Taille de l'affiche TMDB (même taille que les cartes de l'accueil)
const POSTER_BASE_URL = 'https://image.tmdb.org/t/p/w342'

const movieInfos = new Map()

// Demande à TMDB les infos d'un film ou d'une série,
export async function getMovieInfo(tmdbId, type) {
  const cacheKey = `${type}-${tmdbId}`
  if (movieInfos.has(cacheKey)) return movieInfos.get(cacheKey)

  const key = process.env.TMDB_API_KEY
  const isToken = key && key.length > 40
  const url = `https://api.themoviedb.org/3/${type}/${tmdbId}?language=fr-FR${isToken ? '' : `&api_key=${key}`}`
  try {
    const res = await fetch(url, { headers: isToken ? { Authorization: `Bearer ${key}` } : {} })
    if (!res.ok) return { title: null, poster: null }
    const data = await res.json()

    // Les films et les séries n'utilisent pas les mêmes noms de champs
    const title = data.title ?? data.name ?? null
    const originalTitle = data.original_title ?? data.original_name ?? null
    const date = data.release_date ?? data.first_air_date ?? ''

    const info = {
      title,
      poster: data.poster_path ? `${POSTER_BASE_URL}${data.poster_path}` : null,
      originalTitle: originalTitle && originalTitle !== title ? originalTitle : null, // seulement s'il diffère
      description: data.overview || null,
      releaseYear: date ? date.slice(0, 4) : null,
      genres: (data.genres ?? []).map((g) => g.name),
      genreIds: (data.genres ?? []).map((g) => g.id), // numéros TMDB, pour le filtre par genre
      voteCount: data.vote_count ?? 0,
      tmdbRating: data.vote_count > 0 ? data.vote_average : null, // pas de votes = pas de note
    }
    if (info.title) movieInfos.set(cacheKey, info)
    return info
  } catch {
    return { title: null, poster: null }
  }
}
