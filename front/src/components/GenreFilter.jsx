import { Checkbox } from "@/components/ui/checkbox"
import { GENRES } from "@/lib/movies"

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
                {Object.entries(GENRES).map(([id, name]) => {
                    const genreId = Number(id)

                    return (
                        <div
                            key={genreId}
                            className="flex items-center gap-2"
                        >
                            <Checkbox
                                id={`genre-${genreId}`}
                                checked={selectedGenres.includes(genreId)}
                                onCheckedChange={(checked) =>
                                    handleChange(genreId, checked === true)
                                }
                            />

                            <label
                                htmlFor={`genre-${genreId}`}
                                className="cursor-pointer text-sm leading-none"
                            >
                                {name}
                            </label>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
