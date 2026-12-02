// Actions de l'utilisateur connecté sur les films (routes /me/... du back).
import { authRequest, BACKEND_URL } from "@/lib/api"

// Les routes /me/... sont hors /api : on change la base d'URL.
const opts = (options = {}) => ({ ...options, baseUrl: BACKEND_URL })

export const listFavorites = () => authRequest("/me/favorites", opts())
export const listViews = () => authRequest("/me/views", opts())


export const addFavorite = (tmdbId) =>
    authRequest(
        "/me/favorites",
        opts({ method: "POST", body: { tmdbId, type: "movie" } })
    )

export const removeFavorite = (favoriteId) =>
    authRequest(`/me/favorites/${favoriteId}`, opts({ method: "DELETE" }))

// ---------------------------------------------------------------
// Vu / note / commentaire (pas encore branchés sur le back)
//
// Appelées par Accueil.jsx. Si la promesse est rejetée (throw),
// l'ancienne valeur est conservée à l'écran et le message d'erreur est affiché.
// ---------------------------------------------------------------

export const addView = (tmdbId, { rating, comment } = {}) =>
    authRequest(
        "/me/views",
        opts({ method: "POST", body: { tmdbId, type: "movie", rating, comment } })
    )


export const saveRating = (tmdbId, rating) =>
    authRequest(
        `/me/views/${tmdbId}`,
        opts({ method: "PATCH", body: { rating } })
    )

export const saveComment = (tmdbId, comment) =>
    authRequest(
        `/me/views/${tmdbId}`,
        opts({ method: "PATCH", body: { comment } })
    )   

export const removeView = (viewId) =>
    authRequest(`/me/views/${viewId}`, opts({ method: "DELETE" }))

export const updateViewWatched = (tmdbId, watched) =>
    authRequest(
        `/me/views/${tmdbId}`,
        opts({ method: "PATCH", body: { watched } })
    )