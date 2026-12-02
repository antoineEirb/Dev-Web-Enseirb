import { useEffect, useState } from "react"
import MovieCard from "@/components/MovieCard"
import { listFavorites, removeFavorite } from "@/lib/favorites"

export default function Favoris() {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Au chargement de la page : on récupère les favoris
  useEffect(() => {
    listFavorites()
      .then(setFavorites)
      .catch(() => setError("Impossible de charger les favoris"))
      .finally(() => setLoading(false))
  }, [])

  // Clic sur le cœur : la carte disparaît tout de suite (pas de double clic possible),
  // puis on supprime le favori dans le back. En cas d'échec, on remet la carte.
  const handleRemove = (fav) => {
    setError(null)
    setFavorites((list) => list.filter((f) => f.id !== fav.id))
    removeFavorite(fav.id).catch(() => {
      setFavorites((list) => [fav, ...list])
      setError("Impossible de retirer le favori")
    })
  }

  return (
    <section className="flex-1 px-6 py-8 md:px-16">
      <h1 className="text-2xl font-semibold">Favoris</h1>

      {loading && <p className="mt-4 text-muted-foreground">Chargement…</p>}
      {error && <p className="mt-4 text-red-500">{error}</p>}
      {!loading && !error && favorites.length === 0 && (
        <p className="mt-4 text-muted-foreground">Aucun favori pour l'instant.</p>
      )}

      {/* Seul le cœur est branché (retirer des favoris) */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {favorites.map((fav) => (
          <MovieCard
            key={fav.id}
            id={fav.type === "movie" ? fav.tmdbId : undefined} // détails : films seulement
            poster={fav.poster}
            title={fav.title ?? `#${fav.tmdbId}`}
            userRating={fav.rating}
            userComment={fav.comment ?? ""}
            favorite
            onToggleFavorite={() => handleRemove(fav)}
          />
        ))}
      </div>
    </section>
  )
}
