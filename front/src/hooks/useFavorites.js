import { useCallback, useEffect, useRef, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { addFavorite, listFavorites, removeFavorite } from "@/lib/favorites"

const toMap = (list) =>
    new Map(list.filter((f) => f.type === "movie").map((f) => [f.tmdbId, f.id]))

export function useFavorites() {
    const { user } = useAuth()
    const [favorites, setFavorites] = useState(() => new Map()) // tmdbId -> favoriteId
    const [error, setError] = useState(null)
    const pending = useRef(new Set()) // évite les double-clics pendant une requête

    const refresh = useCallback(async () => {
        setFavorites(toMap(await listFavorites()))
    }, [])

    // Charge les favoris à la connexion, les vide à la déconnexion
    useEffect(() => {
        if (!user) {
            setFavorites(new Map())
            return
        }
        let cancelled = false
        listFavorites()
            .then((list) => !cancelled && setFavorites(toMap(list)))
            .catch((err) => !cancelled && setError(err.message))
        return () => {
            cancelled = true
        }
    }, [user])

    const toggleFavorite = useCallback(
        async (tmdbId) => {
            if (pending.current.has(tmdbId)) return
            pending.current.add(tmdbId)
            setError(null)

            try {
                const favoriteId = favorites.get(tmdbId)
                if (favoriteId !== undefined) {
                    await removeFavorite(favoriteId)
                    setFavorites((current) => {
                        const next = new Map(current)
                        next.delete(tmdbId)
                        return next
                    })
                } else {
                    const created = await addFavorite(tmdbId)
                    setFavorites((current) => new Map(current).set(tmdbId, created.id))
                }
            } catch (err) {
                if (err.status === 409) {
                    // Déjà en favori côté serveur : on resynchronise
                    await refresh().catch(() => {})
                } else {
                    setError(err.message)
                }
            } finally {
                pending.current.delete(tmdbId)
            }
        },
        [favorites, refresh]
    )

    return { favorites, toggleFavorite, error }
}