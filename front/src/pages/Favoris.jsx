import { useEffect, useState } from "react"
import MovieCard from "@/components/MovieCard"
import { listFavorites, removeFavorite, saveComment, saveRating } from "@/lib/myMovies"
import { useViews } from "@/hooks/useViews"
import GenreFilter from "@/components/GenreFilter"

export default function Favoris() {
  const [selectedGenres, setSelectedGenres] = useState([])
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [noteOrder, setNoteOrder] = useState("none") // "none", "best" ou "worst"
  const [dateOrder, setDateOrder] = useState("recent") // "recent" ou "old"
  const [watchedFilter, setWatchedFilter] = useState("all") // "all", "watched" ou "notWatched"
  // Vu , note et commentaire
  const { views, toggleView, patchView, error: viewsError } = useViews()
  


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

  // Note et commentaire : même logique que l'accueil (le film doit d'abord être marqué « vu »)
  const changeView = async (tmdbId, patch, saveFn) => {
    const view = views.get(tmdbId)
    if (view?.watched !== true || view?.id === undefined) {
      return setError("Veuillez marquer le film comme vu dans un premier temps")
    }
    setError(null)
    try {
      await saveFn(view.id)
      patchView(tmdbId, patch)
    } catch (err) {
      setError(err.message)
    }
  }
  const changeRating = (tmdbId, rating) =>
    changeView(tmdbId, { rating }, (viewId) => saveRating(viewId, rating))
  const changeComment = (tmdbId, comment) =>
    changeView(tmdbId, { comment }, (viewId) => saveComment(viewId, comment))

  // Note d'un favori 
  const noteOf = (fav) => views.get(fav.tmdbId)?.rating ?? null
  // Voir si Vu est marqué
  const isWatched = (fav) => views.get(fav.tmdbId)?.watched === true

  // Filtre selon le menu Vu 
  const matchesWatched = (fav) =>
    watchedFilter === "all" || (watchedFilter === "watched") === isWatched(fav)

  // Tri par ancienneté, selon le menu « Date d'ajout »
  const byDate = (a, b) => {
    const diff = new Date(b.createdAt) - new Date(a.createdAt) // plus récent d'abord
    return dateOrder === "recent" ? diff : -diff
  }

  // Tri par note
  const byNote = (a, b) => {
    const na = noteOf(a)
    const nb = noteOf(b)
    if (na === nb) return 0 // même note (ou aucune des deux) : la date départagera
    if (na === null) return 1
    if (nb === null) return -1
    return noteOrder === "best" ? nb - na : na - nb
  }

  // Filtre par genres : le film doit avoir TOUS les genres cochés (comme sur l'accueil)
  const matchesGenres = (fav) =>
    selectedGenres.every((id) => (fav.genreIds ?? []).includes(id))

  // Liste affichée : on filtre (genres, vu / non vu), puis on trie par note (si choisie) puis par date
  const shown = favorites
    .filter(matchesGenres)
    .filter(matchesWatched)
    .sort((a, b) => (noteOrder !== "none" ? byNote(a, b) : 0) || byDate(a, b))

  return (
    // Même mise en page que l'accueil : colonne des genres à gauche, page à droite
    <div className="flex flex-1">
      <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-60 shrink-0 self-start border-r p-6 md:block">
        <GenreFilter selectedGenres={selectedGenres} onChange={setSelectedGenres} />
      </aside>

    <section className="flex-1 px-6 py-8 md:px-16">
      <h1 className="text-2xl font-semibold">Favoris</h1>

      {loading && <p className="mt-4 text-muted-foreground">Chargement…</p>}
      {error && <p className="mt-4 text-red-500">{error}</p>}
      {viewsError && <p className="mt-4 text-red-500">{viewsError}</p>}
      {!loading && !error && favorites.length === 0 && (
        <p className="mt-4 text-muted-foreground">Aucun favori pour l'instant.</p>
      )}
      
      {/* Filtre « vu » + deux tris : par note et par date d'ajout */}
      {favorites.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            Vu :
            <select
              value={watchedFilter}
              onChange={(e) => setWatchedFilter(e.target.value)}
              className="rounded-md border bg-background px-2 py-1"
            >
              <option value="all">Tous</option>
              <option value="watched">Vus</option>
              <option value="notWatched">Non vus</option>
            </select>
          </label>
          <label className="flex items-center gap-2">
            Note :
            <select
              value={noteOrder}
              onChange={(e) => setNoteOrder(e.target.value)}
              className="rounded-md border bg-background px-2 py-1"
            >
              <option value="none">—</option>
              <option value="best">Meilleure note</option>
              <option value="worst">Moins bonne note</option>
            </select>
          </label>
          <label className="flex items-center gap-2">
            Date d'ajout :
            <select
              value={dateOrder}
              onChange={(e) => setDateOrder(e.target.value)}
              className="rounded-md border bg-background px-2 py-1"
            >
              <option value="recent">Plus récents</option>
              <option value="old">Plus anciens</option>
            </select>
          </label>
        </div>
      )}

      {favorites.length > 0 && shown.length === 0 && (
        <p className="mt-4 text-muted-foreground">Aucun favori ne correspond.</p>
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
            watched={views.get(fav.tmdbId)?.watched === true}
            userRating={views.get(fav.tmdbId)?.rating ?? null}
            userComment={views.get(fav.tmdbId)?.comment ?? ""}
            onToggleFavorite={() => handleRemove(fav)}
            onToggleWatched={() => toggleView(fav.tmdbId)}
            onChangeRating={(rating) => changeRating(fav.tmdbId, rating)}
            onChangeComment={(comment) => changeComment(fav.tmdbId, comment)}
          />
        ))}
      </div>
    </section>
    </div>
  )
}
