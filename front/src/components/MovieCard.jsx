import { useState } from "react"
import { Eye, Heart, Star, UsersRound } from "lucide-react"
import { Card } from "@/components/ui/card"
import MovieDialog from "@/components/MovieDialog"
import { useAuth } from "@/context/AuthContext"

// Tous les props sont optionnels : tu les brancheras sur tes données plus tard.
//
// id               : id TMDB (sert à charger les détails à l'ouverture)
// poster           : URL de l'affiche
// title            : titre du film
// originalTitle    : titre original (affiché seulement s'il diffère)
// description      : synopsis
// releaseYear      : année de sortie
// genres           : liste de noms de genres
// originalLanguage : langue d'origine (déjà en toutes lettres)
// userRating       : note de l'utilisateur sur ton site (1 à 5).
//                    null / undefined = pas de note.
// userComment      : commentaire de l'utilisateur ("" = aucun)
// tmdbRating       : note globale TMDB (vote_average, de 0 à 10)
// voteCount        : nombre de votes TMDB
// watched          : le film est marqué comme vu
// favorite         : le film est en favori
// onToggleWatched  : appelé au clic sur le tag « vu »
// onToggleFavorite : appelé au clic sur le tag « favori »
// onChangeRating   : appelé avec la nouvelle note (1 à 5, ou null pour l'effacer)
// onChangeComment  : appelé avec le nouveau commentaire ("" pour le supprimer)
export default function MovieCard({
  id,
  poster,
  title,
  originalTitle,
  description,
  releaseYear,
  genres,
  originalLanguage,
  userRating = null,
  userComment = "",
  tmdbRating,
  voteCount,
  watched = false,
  favorite = false,
  onToggleWatched,
  onToggleFavorite,
  onChangeRating,
  onChangeComment,
}) {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)

  // Évite d'ouvrir la grande carte quand on clique sur un tag.
  const handle = (callback) => (event) => {
    event.stopPropagation()
    callback?.()
  }

  // Ouverture au clavier (Entrée / Espace), seulement si la carte elle-même a le focus
  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      setOpen(true)
    }
  }

  const hasRating = userRating !== null && userRating !== undefined
  const tmdbPercent =
    tmdbRating != null ? Math.round(tmdbRating * 10) : null

  return (
    <>
      <Card
        role="button"
        tabIndex={0}
        aria-label={title ? `Voir les détails de ${title}` : "Voir les détails"}
        onClick={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        className="cursor-pointer overflow-hidden bg-muted p-0 gap-0 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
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
            {/* Note de l'utilisateur : uniquement connecté et si le film est vu.
                La note n'est jamais effacée, elle est juste masquée ici. */}
            {user &&
              watched &&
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

            {/* Tags vu / favori : uniquement si l'utilisateur est connecté */}
            {user && (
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
            )}
          </div>

          <h3 className="truncate text-sm font-medium">{title}</h3>
          <p className="line-clamp-3 text-xs text-muted-foreground">{description}</p>
        </div>
      </Card>

      {/* Hors de <Card> : les clics dans la fenêtre ne remontent pas à la carte */}
      <MovieDialog
        open={open}
        onOpenChange={setOpen}
        id={id}
        poster={poster}
        title={title}
        originalTitle={originalTitle}
        description={description}
        releaseYear={releaseYear}
        genres={genres}
        originalLanguage={originalLanguage}
        tmdbRating={tmdbRating}
        voteCount={voteCount}
        userRating={userRating}
        userComment={userComment}
        watched={watched}
        favorite={favorite}
        onToggleWatched={onToggleWatched}
        onToggleFavorite={onToggleFavorite}
        onChangeRating={onChangeRating}
        onChangeComment={onChangeComment}
      />
    </>
  )
}