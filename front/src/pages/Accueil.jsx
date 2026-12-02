import { useCallback, useEffect, useRef, useState } from "react"
import { Loader2, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import MovieCard from "@/components/MovieCard"
import GenreFilter from "@/components/GenreFilter"
import { getPopularMovies, searchMovies, discoverMovies } from "@/lib/movies"
import { useFavorites } from "@/hooks/useFavorites"
import { saveComment, saveRating } from "@/lib/myMovies"
import {useViews} from "@/hooks/useViews"

// TMDB ne donne pas accès au-delà de la page 500
const MAX_PAGES = 500

// Recherche vide : films populaires. Texte : recherche TMDB, Si Genre et pas de texte on filtre par genre.
const fetchPage = (query, genres, page, signal) => {
    if (query) {
        return searchMovies(query, page, { signal })
    }

    if (genres.length > 0) {
        return discoverMovies(genres, page, { signal })
    }

    return getPopularMovies(page, { signal })
}

export default function Accueil() {
  const [search, setSearch] = useState("")
  const [movies, setMovies] = useState([])
  const [page, setPage] = useState(0) // dernière page chargée (0 = aucune)
  const [totalPages, setTotalPages] = useState(1)
  const [selectedGenres, setSelectedGenres] = useState([])
  const [loading, setLoading] = useState(true) // chargement de la 1re page
  const [loadingMore, setLoadingMore] = useState(false) // pages suivantes
  const [error, setError] = useState(null) // erreur sur la 1re page
  const [moreError, setMoreError] = useState(null) // erreur sur une page suivante

  // Favoris de l'utilisateur (tmdbId -> id du favori en base)
  const { favorites, toggleFavorite, error: favoritesError } = useFavorites()
  const { views, toggleView, patchView, error: viewsError } = useViews()
  const [actionError, setActionError] = useState(null) // erreur vu / note / commentaire

  const sentinelRef = useRef(null)
  const controllerRef = useRef(null) // requête en cours, à annuler si la recherche change

  const query = search.trim()
  const hasMore = page > 0 && page < Math.min(totalPages, MAX_PAGES)

  // Nouvelle recherche (à chaque frappe) : on repart de la page 1.
  // L'ancienne requête est annulée pour ne pas écraser la bonne liste,
  // et l'ancienne liste reste affichée pendant le chargement.
  useEffect(() => {
    const controller = new AbortController()
    controllerRef.current = controller

    setLoading(true)
    setLoadingMore(false)
    setError(null)
    setMoreError(null)

    fetchPage(query, selectedGenres, 1, controller.signal)
      .then((result) => {
        setMovies(result.movies)
        setPage(1)
        setTotalPages(result.totalPages)
      })
      .catch((err) => {
        if (err.name === "AbortError") return
        setError(err.message)
        setMovies([])
        setPage(0)
        setTotalPages(1)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controllerRef.current?.abort()
  }, [query, selectedGenres])

  // Charge la page suivante et l'ajoute à la suite, sans doublon
  // (TMDB peut renvoyer le même film sur deux pages).
  const loadMore = useCallback(async () => {
    const controller = new AbortController()
    controllerRef.current = controller

    setLoadingMore(true)
    setMoreError(null)
    try {
      const result = await fetchPage(query, selectedGenres, page + 1, controller.signal)
      setMovies((current) => {
        const known = new Set(current.map((movie) => movie.id))
        return [
          ...current,
          ...result.movies.filter((movie) => !known.has(movie.id)),
        ]
      })
      setPage(result.page)
      setTotalPages(result.totalPages)
    } catch (err) {
      if (err.name === "AbortError") return
      setMoreError(err.message)
    } finally {
      if (!controller.signal.aborted) setLoadingMore(false)
    }
  }, [query, selectedGenres, page])

  // Quand le bas de la liste approche (600 px avant), on charge la suite :
  // la page suivante est prête avant que l'utilisateur n'arrive en bas.
  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasMore || loading || loadingMore || moreError) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) loadMore()
      },
      { rootMargin: "600px" }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, loading, loadingMore, moreError, loadMore])

  // Modifie un ou plusieurs champs d'un film (userRating, userComment...).
  // Plus tard : appelle aussi ton back ici.
  const update = (id, patch) =>
    setMovies((current) =>
      current.map((movie) => (movie.id === id ? { ...movie, ...patch } : movie))
    )

  // Enregistre d'abord (back), puis met à jour l'affichage si ça a réussi.
  // En cas d'erreur, l'ancienne valeur est conservée.
  const save = async (id, patch, saveFn) => {
    setActionError(null)
    try {
      await saveFn()
      update(id, patch)
    } catch (err) {
      setActionError(err.message)
    }
  }


  const changeRating = async (movie, rating) =>{
    const viewId = views.get(movie.id)?.id
    if ( views.get(movie.id)?.watched !== true || viewId === undefined ) return setActionError("Veuillez marquer le film comme vu dans un premier temps")
    setActionError(null)
    try {
      await saveRating(viewId, rating)
      patchView(movie.id, { rating })
    } catch (err) {
      setActionError(err.message)
    }
    
  }
  const changeComment = async (movie, comment) => {
    const viewId = views.get(movie.id)?.id
    if ( views.get(movie.id)?.watched !== true || viewId === undefined ) return setActionError("Veuillez marquer le film comme vu dans un premier temps")
      setActionError(null)
    try {
      await saveComment(viewId, comment)
      patchView(movie.id, { comment })
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <div className="flex flex-1">
      {/* Colonne des filtres */}
      <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-60 shrink-0 self-start border-r p-6 md:block">
        <GenreFilter
          selectedGenres={selectedGenres}
          onChange={setSelectedGenres}
        />
      </aside>
      {/* Recherche + grille */}
      <section className="flex-1 px-6 py-4 md:px-12">
        <div className="relative mx-auto max-w-xl">
          <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Rechercher"
            aria-label="Rechercher un film"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-12 rounded-full border-0 bg-muted pl-12 text-lg md:text-lg"
          />
        </div>

        {favoritesError && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {favoritesError}
          </p>
        )}

        {actionError && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {actionError}
          </p>
        )}

        {error && (
          <p role="alert" className="mt-8 text-destructive">
            {error}
          </p>
        )}

        {loading && movies.length === 0 && (
          <p role="status" className="mt-8 text-muted-foreground">
            Chargement…
          </p>
        )}

        {!loading && !error && movies.length === 0 && (
          <p className="mt-8 text-muted-foreground">Aucun film trouvé.</p>
        )}

        {movies.length > 0 && (
          <>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {movies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  {...movie}
                  favorite={favorites.has(movie.id)}
                  onToggleWatched={() => toggleView(movie.id)}
                  onToggleFavorite={() => toggleFavorite(movie.id)}
                  onChangeRating={(rating) => changeRating(movie, rating)}
                  onChangeComment={(comment) => changeComment(movie, comment)}
                  watched={views.get(movie.id)?.watched === true}
                  userRating={views.get(movie.id)?.rating ?? null}
                  userComment={views.get(movie.id)?.comment ?? ""}
                />
              ))}
            </div>

            {/* Repère surveillé pour déclencher le chargement de la suite */}
            <div ref={sentinelRef} aria-hidden="true" />

            <div className="flex min-h-20 items-center justify-center py-6">
              {loadingMore && (
                <p
                  role="status"
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <Loader2 className="size-4 animate-spin" />
                  Chargement…
                </p>
              )}

              {moreError && (
                <div className="flex flex-col items-center gap-2">
                  <p role="alert" className="text-sm text-destructive">
                    {moreError}
                  </p>
                  <button
                    type="button"
                    onClick={loadMore}
                    className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
                  >
                    Réessayer
                  </button>
                </div>
              )}

              {!hasMore && !loading && !loadingMore && !moreError && (
                <p className="text-sm text-muted-foreground">
                  Fin des résultats.
                </p>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  )
}