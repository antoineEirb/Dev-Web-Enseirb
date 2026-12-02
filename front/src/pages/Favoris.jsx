import { useEffect, useState } from "react"
import MovieCard from "@/components/MovieCard"
import { listFavorites, removeFavorite, saveWatched } from "@/lib/myMovies"

export default function Favoris() {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sortBy, setSortBy] = useState("recent") // "recent" ou "old"

  // Au chargement de la page : on récupère les favoris
  useEffect(() => {
    listFavorites()
      .then(setFavorites)
      .catch(() => setError("Impossible de charger les favoris"))
      .finally(() => setLoading(false))
  }, [])

  // Clic sur le cœur : la carte disparaît tout de suite (pas de double clic possible),
  const handleRemove = (fav) => {
    setError(null)
    setFavorites((list) => list.filter((f) => f.id !== fav.id))
    removeFavorite(fav.id).catch(() => {
      setFavorites((list) => [fav, ...list])
      setError("Impossible de retirer le favori")
    })
  }

  // Clic sur l'œil : comme sur l'accueil, on appelle saveWatched (Antoine) puis on met à jour la carte.
  // Tant que saveWatched est vide (pas encore de back pour le « vu »), rien n'est enregistré.
  const handleToggleWatched = async (fav) => {
    const watched = !fav.watched
    setError(null)
    try {
      await saveWatched(fav.tmdbId, watched)
      setFavorites((list) => list.map((f) => (f.id === fav.id ? { ...f, watched } : f)))
    } catch (err) {
      setError(err.message)
    }
  }

  // Liste affichée : triée par date d'ajout ([...] = copie, pour ne pas modifier l'état directement)
  const shown = [...favorites].sort((a, b) =>
      sortBy === "recent"
        ? new Date(b.createdAt) - new Date(a.createdAt)
        : new Date(a.createdAt) - new Date(b.createdAt)
    )

  return (
    <section className="flex-1 px-6 py-8 md:px-16">
      <h1 className="text-2xl font-semibold">Favoris</h1>

      {loading && <p className="mt-4 text-muted-foreground">Chargement…</p>}
      {error && <p className="mt-4 text-red-500">{error}</p>}
      {!loading && !error && favorites.length === 0 && (
        <p className="mt-4 text-muted-foreground">Aucun favori pour l'instant.</p>
      )}

      {/* Tri par date */}
      {favorites.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            Trier par :
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-md border bg-background px-2 py-1"
            >
              <option value="recent">Plus récents</option>
              <option value="old">Plus anciens</option>
            </select>
          </label>
        </div>
      )}

      {/* Cœur : retirer des favoris. Œil : « vu » (comme sur l'accueil) */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {shown.map((fav) => (
          <MovieCard
            key={fav.id}
            {...fav} // titre, affiche, résumé, année, genres, note TMDB...
            id={fav.type === "movie" ? fav.tmdbId : undefined} // détails : films seulement
            title={fav.title ?? `#${fav.tmdbId}`}
            favorite
            onToggleFavorite={() => handleRemove(fav)}
            onToggleWatched={() => handleToggleWatched(fav)}
          />
        ))}
      </div>
    </section>
  )
}
