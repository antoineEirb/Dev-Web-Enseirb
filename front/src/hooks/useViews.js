import { useCallback, useEffect, useRef, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { addView, listViews, updateViewWatched } from "@/lib/myMovies"

const toMap = (list) =>
    new Map(list.filter((f) => f.type === "movie").map((f) => [f.tmdbId, f]))

export function useViews() {
    const { user } = useAuth()
    const [views, setViews] = useState(() => new Map()) // tmdbId -> vu entier
    const [error, setError] = useState(null)
    const pending = useRef(new Set()) // évite les double-clics pendant une requête

    const refresh = useCallback(async () => {
        setViews(toMap(await listViews()))
    }, [])

    // Charge les favoris à la connexion, les vide à la déconnexion
    useEffect(() => {
        if (!user) {
            setViews(new Map())
            return
        }
        let cancelled = false
        listViews()
            .then((list) => !cancelled && setViews(toMap(list)))
            .catch((err) => !cancelled && setError(err.message))
        return () => {
            cancelled = true
        }
    }, [user])

    const toggleView = useCallback(
        async (tmdbId) => {
            if (pending.current.has(tmdbId)) return
            pending.current.add(tmdbId)
            setError(null)

            try {
                const viewID = views.get(tmdbId)?.id
                if (viewID !== undefined) {
                    await updateViewWatched(viewID, !views.get(tmdbId)?.watched)
                    patchView(tmdbId, { watched: !views.get(tmdbId)?.watched })
                } else {
                    const created = await addView(tmdbId)
                    setViews((current) => new Map(current).set(tmdbId, created))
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
        [views, refresh]
    )

    const patchView = useCallback((tmdbId, patch) => {
        setViews((current) => {
            const next = new Map(current)
            next.set(tmdbId, { ...current.get(tmdbId), ...patch })
            return next
        })
    }, [])

    return { views, toggleView, patchView, error }
}