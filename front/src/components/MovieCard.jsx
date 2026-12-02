import { Eye, Heart, Star, UsersRound } from "lucide-react"
import { Card } from "@/components/ui/card"

// Tous les props sont optionnels : tu les brancheras sur tes données plus tard.
//
// poster           : URL de l'affiche
// title            : titre du film
// description      : synopsis
// userRating       : note de l'utilisateur sur ton site (0 à 5).
//                    null / undefined = pas de note, 0 = noté à 0.
// tmdbRating       : note globale TMDB (vote_average, de 0 à 10)
// watched          : le film est marqué comme vu
// favorite         : le film est en favori
// onToggleWatched  : appelé au clic sur le tag « vu »
// onToggleFavorite : appelé au clic sur le tag « favori »
export default function MovieCard({
  poster,
  title,
  description,
  userRating = null,
  tmdbRating,
  watched = false,
  favorite = false,
  onToggleWatched,
  onToggleFavorite,
}) {
  // Évite de déclencher le futur clic sur la carte (ouverture agrandie).
  const handle = (callback) => (event) => {
    event.stopPropagation()
    callback?.()
  }

  const hasRating = userRating !== null && userRating !== undefined
  const tmdbPercent =
    tmdbRating != null ? Math.round(tmdbRating * 10) : null

  return (
    <Card className="overflow-hidden bg-muted p-0 gap-0">
      <div className="relative aspect-2/3 w-full bg-muted-foreground/10">
        {poster && (
          <img
            src={poster}
            alt={title ? `Affiche de ${title}` : "Affiche du film"}
            className="h-full w-full object-cover"
          />
        )}

        {/* Note globale TMDB */}
        {tmdbPercent !== null && (
          <div
            className="absolute bottom-2 right-2 flex items-center gap-1 rounded-md bg-black/75 px-1.5 py-0.5 text-xs font-medium text-white"
            aria-label={`Note des utilisateurs TMDB : ${tmdbPercent} %`}
          >
            <UsersRound className="size-3" />
            {tmdbPercent}%
          </div>
        )}
      </div>

      <div className="space-y-1.5 border-t border-foreground/60 p-2.5">
        <div className="flex min-h-6 items-center justify-between gap-2">
          {/* Note de l'utilisateur : uniquement si le film est vu.
              La note n'est jamais effacée, elle est juste masquée ici. */}
          {watched &&
            (hasRating ? (
              <div className="flex gap-0.5" aria-label={`Ma note : ${userRating} sur 5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`size-3.5 ${
                      i < userRating
                        ? "fill-yellow-600/70 text-yellow-600/70"
                        : "fill-muted-foreground/60 text-muted-foreground/60"
                    }`}
                  />
                ))}
              </div>
            ) : (
              <span className="text-xs text-muted-foreground">Pas de note</span>
            ))}

          {/* Tags vu / favori */}
          <div className="ml-auto flex gap-1">
            <button
              type="button"
              onClick={handle(onToggleWatched)}
              aria-pressed={watched}
              aria-label={watched ? "Retirer des films vus" : "Marquer comme vu"}
              title={watched ? "Film vu" : "Marquer comme vu"}
              className={`flex size-6 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                watched
                  ? "border-green-600 bg-green-600 text-white"
                  : "border-muted-foreground/40 text-muted-foreground hover:border-green-600 hover:text-green-600"
              }`}
            >
              <Eye className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={handle(onToggleFavorite)}
              aria-pressed={favorite}
              aria-label={favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
              title={favorite ? "Film favori" : "Ajouter aux favoris"}
              className={`flex size-6 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                favorite
                  ? "border-red-600 bg-red-600 text-white"
                  : "border-muted-foreground/40 text-muted-foreground hover:border-red-600 hover:text-red-600"
              }`}
            >
              <Heart className={`size-3.5 ${favorite ? "fill-current" : ""}`} />
            </button>
          </div>
        </div>

        <h3 className="truncate text-sm font-medium">{title}</h3>
        <p className="line-clamp-3 text-xs text-muted-foreground">{description}</p>
      </div>
    </Card>
  )
}