import { useEffect, useState } from "react"
import MovieCard from "@/components/MovieCard"
import { api } from "@/lib/api"

export default function Favoris() {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Au chargement de la page : on récupère les favoris
  useEffect(() => {
    api
      .favorites()
      .then(setFavorites)
      .catch(() => setError("Impossible de charger les favoris"))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section className="flex-1 px-6 py-8 md:px-16">
      <h1 className="text-2xl font-semibold">Favoris</h1>

      {loading && <p className="mt-4 text-muted-foreground">Chargement…</p>}
      {error && <p className="mt-4 text-red-500">{error}</p>}
      {!loading && !error && favorites.length === 0 && (
        <p className="mt-4 text-muted-foreground">Aucun favori pour l'instant.</p>
      )}

      {/* Affichage seulement : les boutons ne sont pas encore branchés */}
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
          />
        ))}
      </div>
    </section>
  )
}
