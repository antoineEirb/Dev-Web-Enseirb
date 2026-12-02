// Taille de l'affiche TMDB (même taille que les cartes de l'accueil)
const POSTER_BASE_URL = 'https://image.tmdb.org/t/p/w342'

const movieInfos = new Map()

// Demande à TMDB le titre et l'affiche d'un film ou d'une série.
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
