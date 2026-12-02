import { useEffect, useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import MovieCard from "@/components/MovieCard"
import { getPopularMovies, searchMovies } from "@/lib/movies"

export default function Accueil() {
  const [search, setSearch] = useState("")
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Recherche vide : films populaires. Sinon : recherche TMDB.
  // La saisie est retardée de 300 ms
  useEffect(() => {
    const query = search.trim()
    const controller = new AbortController()

    const timer = setTimeout(async () => {
      setLoading(true)
      setError(null)
      try {
        const { signal } = controller
        const result = query
          ? await searchMovies(query, { signal })
          : await getPopularMovies(1, { signal })
        setMovies(result.movies)
      } catch (err) {
        if (err.name === "AbortError") return
        setError(err.message)
        setMovies([])
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, query ? 300 : 0)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [search])

  // Bascule un champ booléen (watched / favorite) pour un film.
  // Plus tard : appelle aussi ton back ici.
  const toggle = (id, field) =>
    setMovies((current) =>
      current.map((movie) =>
        movie.id === id ? { ...movie, [field]: !movie[field] } : movie
      )
    )

  return (
    <div className="flex flex-1">
      {/* Colonne des filtres */}
      <aside className="hidden w-60 shrink-0 border-r p-6 md:block">
        <h2 className="text-xl font-medium underline underline-offset-4">
          Filtres
        </h2>
        {/* Tes filtres viendront ici */}
      </aside>

      {/* Recherche + grille */}
      <section className="flex-1 px-6 py-4 md:px-12">
        <div className="relative max-w-xl">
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
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                poster={movie.poster}
                title={movie.title}
                description={movie.description}
                userRating={movie.userRating}
                tmdbRating={movie.tmdbRating}
                watched={movie.watched}
                favorite={movie.favorite}
                onToggleWatched={() => toggle(movie.id, "watched")}
                onToggleFavorite={() => toggle(movie.id, "favorite")}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}