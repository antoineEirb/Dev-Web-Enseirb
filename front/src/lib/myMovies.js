// Actions de l'utilisateur connecté sur les films (routes /me/... du back).
import { authRequest, BACKEND_URL } from "@/lib/api"

// Les routes /me/... sont hors /api : on change la base d'URL.
const opts = (options = {}) => ({ ...options, baseUrl: BACKEND_URL })

export const listFavorites = () => authRequest("/me/favorites", opts())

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

// Appelée à chaque clic sur le bouton « vu ».
// watched : true (marqué comme vu) ou false (retiré des films vus)
export async function saveWatched(tmdbId, watched) {
    // TODO (back) : enregistrer le statut « vu » du film pour l'utilisateur connecté
}

// Appelée à chaque clic sur une étoile.
// rating : de 1 à 5, ou null quand l'utilisateur reclique sur sa note actuelle pour l'effacer
export async function saveRating(tmdbId, rating) {
    // TODO (back) : enregistrer la note (ou la supprimer si null)
}

// Appelée au clic sur « Enregistrer ».
// comment : le texte, ou "" quand l'utilisateur a vidé le champ pour supprimer son commentaire
export async function saveComment(tmdbId, comment) {
    // TODO (back) : enregistrer le commentaire (ou le supprimer si "")
}