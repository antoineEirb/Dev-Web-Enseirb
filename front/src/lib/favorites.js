import { authRequest, BACKEND_URL } from "@/lib/api"

// Les favoris sont montés sur /me/favorites (hors /api) : on change la base d'URL.
const opts = (options = {}) => ({ ...options, baseUrl: BACKEND_URL })

export const listFavorites = () => authRequest("/me/favorites", opts())

export const addFavorite = (tmdbId) =>
    authRequest(
        "/me/favorites",
        opts({ method: "POST", body: { tmdbId, type: "movie" } })
    )

// Attention : le DELETE attend l'id du favori en base, pas l'id TMDB
export const removeFavorite = (favoriteId) =>
    authRequest(`/me/favorites/${favoriteId}`, opts({ method: "DELETE" }))