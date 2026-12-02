import { Checkbox } from "@/components/ui/checkbox"

const TMDB_GENRES = [
    { id: 28, name: "Action" },
    { id: 12, name: "Aventure" },
    { id: 16, name: "Animation" },
    { id: 35, name: "Comédie" },
    { id: 80, name: "Crime" },
    { id: 99, name: "Documentaire" },
    { id: 18, name: "Drame" },
    { id: 10751, name: "Familial" },
    { id: 14, name: "Fantastique" },
    { id: 36, name: "Histoire" },
    { id: 27, name: "Horreur" },
    { id: 10402, name: "Musique" },
    { id: 9648, name: "Mystère" },
    { id: 10749, name: "Romance" },
    { id: 878, name: "Science-fiction" },
    { id: 10770, name: "Téléfilm" },
    { id: 53, name: "Thriller" },
    { id: 10752, name: "Guerre" },
    { id: 37, name: "Western" },
]

export default function GenreFilter({
    selectedGenres = [],
    onChange = () => {},
}) {
    const handleChange = (genreId, checked) => {
        if (checked) {
            onChange([...selectedGenres, genreId])
        } else {
            onChange(selectedGenres.filter((id) => id !== genreId))
        }
    }

    return (
        <div className="pr-2">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="font-medium">Genres</h3>

                {selectedGenres.length > 0 && (
                    <button
                        type="button"
                        onClick={() => onChange([])}
                        className="text-xs text-muted-foreground underline hover:text-foreground"
                    >
                        Tout effacer
                    </button>
                )}
            </div>

            <div className="space-y-3">
                {TMDB_GENRES.map((genre) => (
                    <div
                        key={genre.id}
                        className="flex items-center gap-2"
                    >
                        <Checkbox
                            id={`genre-${genre.id}`}
                            checked={selectedGenres.includes(genre.id)}
                            onCheckedChange={(checked) =>
                                handleChange(genre.id, checked === true)
                            }
                        />

                        <label
                            htmlFor={`genre-${genre.id}`}
                            className="cursor-pointer text-sm leading-none"
                        >
                            {genre.name}
                        </label>
                    </div>
                ))}
            </div>
        </div>
    )
}