import { useEffect, useState } from "react"
import { Eye, Heart, Star, UsersRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useAuth } from "@/context/AuthContext"
import { getMovieDetails } from "@/lib/movies"

// Détails déjà chargés : évite de rappeler le serveur si on rouvre le même film
const detailsCache = new Map()

// 136 -> "2 h 16 min"
function formatRuntime(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} min`
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")} min`
}

// Sélecteur de note (1 à 5). Recliquer sur la note actuelle l'efface.
function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(null)
  const shown = hover ?? value ?? 0

  return (
    <div
      className="flex gap-1"
      role="radiogroup"
      aria-label="Ma note"
      onMouseLeave={() => setHover(null)}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} sur 5`}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(value === n ? null : n)}
          className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          <Star
            className={`size-7 transition-colors ${
              n <= shown
                ? "fill-yellow-600/70 text-yellow-600/70"
                : "fill-muted-foreground/30 text-muted-foreground/60"
            }`}
          />
        </button>
      ))}
    </div>
  )
}

// Grande carte d'un film : infos TMDB + actions (si connecté).
// Les modifications sont remontées via les callbacks : rien n'est enregistré ici.
export default function MovieDialog({
  open,
  onOpenChange,
  id,
  poster,
  title,
  description,
  releaseYear,
  genres = [],
  tmdbRating,
  voteCount,
  userRating = null,
  userComment = "",
  watched = false,
  favorite = false,
  onToggleWatched,
  onToggleFavorite,
  onChangeRating,
  onChangeComment,
}) {
  const { user } = useAuth()

  // Détails TMDB (durée, réalisateur, casting) : chargés à l'ouverture
  const [details, setDetails] = useState(() => detailsCache.get(id) ?? null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState(null)

  useEffect(() => {
    if (!open || id == null) return

    const cached = detailsCache.get(id)
    if (cached) {
      setDetails(cached)
      setDetailsLoading(false)
      return
    }

    const controller = new AbortController()
    setDetailsLoading(true)
    setDetailsError(null)
    getMovieDetails(id, { signal: controller.signal })
      .then((result) => {
        detailsCache.set(id, result)
        setDetails(result)
      })
      .catch((err) => {
        if (err.name !== "AbortError") setDetailsError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setDetailsLoading(false)
      })

    return () => controller.abort()
  }, [open, id])

  // Brouillon du commentaire : on n'enregistre que sur "Enregistrer"
  const [draft, setDraft] = useState(userComment ?? "")
  useEffect(() => {
    if (open) setDraft(userComment ?? "")
  }, [open, userComment])

  const tmdbPercent = tmdbRating != null ? Math.round(tmdbRating * 10) : null
  const savedComment = userComment ?? ""
  const isDirty = draft.trim() !== savedComment

  const shownGenres = details?.genres?.length ? details.genres : genres
  const meta = [
    releaseYear,
    details?.runtime && formatRuntime(details.runtime),
    shownGenres.join(", "),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-5xl">
        <div className="grid gap-6 sm:grid-cols-[240px_1fr]">
          {/* Affiche */}
          <div className="mx-auto w-44 sm:w-full">
            <div className="aspect-2/3 w-full overflow-hidden rounded-lg bg-muted-foreground/10">
              {poster && (
                <img
                  src={poster}
                  alt={title ? `Affiche de ${title}` : "Affiche du film"}
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            {/* Vu / favori : sous l'affiche, uniquement si connecté */}
            {user && (
              <div className="mt-3 flex flex-col gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={watched ? "default" : "outline"}
                  aria-pressed={watched}
                  onClick={onToggleWatched}
                  className={`w-full ${
                    watched ? "bg-green-600 text-white hover:bg-green-600/90" : ""
                  }`}
                >
                  <Eye className="size-4" />
                  {watched ? "Vu" : "Marquer comme vu"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={favorite ? "default" : "outline"}
                  aria-pressed={favorite}
                  onClick={onToggleFavorite}
                  className={`w-full ${
                    favorite ? "bg-red-600 text-white hover:bg-red-600/90" : ""
                  }`}
                >
                  <Heart className={`size-4 ${favorite ? "fill-current" : ""}`} />
                  {favorite ? "Dans mes favoris" : "Ajouter aux favoris"}
                </Button>
              </div>
            )}
          </div>

          <div className="min-w-0 space-y-4">
            <DialogHeader>
              <DialogTitle className="text-2xl">{title}</DialogTitle>
              <DialogDescription>{meta || "Informations du film"}</DialogDescription>
            </DialogHeader>

            {details?.directors.length > 0 && (
              <p className="text-sm text-muted-foreground">
                Réalisé par{" "}
                <span className="font-medium text-foreground">
                  {details.directors.join(", ")}
                </span>
              </p>
            )}

            {/* Note TMDB */}
            {tmdbPercent !== null && (
              <div className="flex items-center gap-2 text-sm">
                <span className="flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 font-medium text-white">
                  <UsersRound className="size-4" />
                  {tmdbPercent}%
                </span>
                <span className="text-muted-foreground">
                  {voteCount} vote{voteCount > 1 ? "s" : ""} sur TMDB
                </span>
              </div>
            )}

            {details?.tagline && (
              <p className="text-sm italic text-muted-foreground">
                « {details.tagline} »
              </p>
            )}

            <div>
              <h3 className="mb-1 text-sm font-semibold">Synopsis</h3>
              <p className="text-sm text-muted-foreground">
                {description || "Aucun synopsis disponible."}
              </p>
            </div>

            {detailsLoading && (
              <p role="status" className="text-sm text-muted-foreground">
                Chargement des détails…
              </p>
            )}
            {detailsError && (
              <p role="alert" className="text-sm text-destructive">
                {detailsError}
              </p>
            )}

            {details && (
              <>
                {details.cast.length > 0 && (
                  <div>
                    <h3 className="mb-2 text-sm font-semibold">Casting</h3>
                    <ul className="flex gap-3 overflow-x-auto pb-2">
                      {details.cast.map((person) => (
                        <li key={person.id} className="w-20 shrink-0 text-center">
                          <div className="mx-auto size-16 overflow-hidden rounded-full bg-muted-foreground/10">
                            {person.photo && (
                              <img
                                src={person.photo}
                                alt=""
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                          <p className="mt-1 text-xs font-medium leading-tight">
                            {person.name}
                          </p>
                          {person.character && (
                            <p className="line-clamp-2 text-xs leading-tight text-muted-foreground">
                              {person.character}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}

            {/* Partie réservée aux utilisateurs connectés */}
            {user ? (
              <div className="space-y-4 border-t pt-4">
                {watched ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <h3 className="text-sm font-semibold">Ma note</h3>
                      <StarPicker value={userRating} onChange={onChangeRating} />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="movie-comment" className="text-sm font-semibold">
                        Mon commentaire
                      </label>
                      <Textarea
                        id="movie-comment"
                        rows={4}
                        maxLength={2000}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder="Qu'avez-vous pensé de ce film ?"
                      />
                      <div className="flex justify-end gap-2">
                        {savedComment && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => onChangeComment?.("")}
                          >
                            Supprimer
                          </Button>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          disabled={!isDirty}
                          onClick={() => onChangeComment?.(draft.trim())}
                        >
                          {savedComment ? "Modifier" : "Enregistrer"}
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Marquez le film comme vu pour pouvoir le noter et le commenter.
                  </p>
                )}
              </div>
            ) : (
              <p className="border-t pt-4 text-sm text-muted-foreground">
                Connectez-vous pour ajouter ce film à vos favoris, le marquer comme
                vu, le noter et le commenter.
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}