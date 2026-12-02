import { useEffect, useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { api } from "@/lib/api"

// Texte affiché pour chaque action
const ACTION_LABELS = {
  FAVORITE_ADDED: "Ajouté aux favoris",
  FAVORITE_REMOVED: "Retiré des favoris",
  WATCHED: "Vu",
}

export default function Profil() {
  const { user } = useAuth()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Au chargement de la page : on récupère l'historique
  useEffect(() => {
    api
      .log()
      .then(setLogs)
      .catch(() => setError("Impossible de charger l'activité"))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section className="flex-1 px-6 py-8 md:px-16">
      <h1 className="text-2xl font-semibold">Profil</h1>
      <p className="mt-4 text-muted-foreground">{user?.email}</p>

      <h2 className="mt-8 text-xl font-semibold">Mon activité</h2>

      {loading && <p className="mt-4 text-muted-foreground">Chargement…</p>}
      {error && <p className="mt-4 text-red-500">{error}</p>}
      {!loading && !error && logs.length === 0 && (
        <p className="mt-4 text-muted-foreground">Aucune activité pour l'instant.</p>
      )}

      <ul className="mt-4 space-y-3">
        {logs.map((log) => (
          <li key={log.id} className="flex items-center gap-4 rounded-md border p-3">
            {log.poster ? (
              <img src={log.poster} alt={log.title ?? "Affiche"} className="h-24 w-16 rounded object-cover" />
            ) : (
              <div className="h-24 w-16 rounded bg-muted" />
            )}

            <div>
              <p className="font-semibold">{log.title ?? `#${log.tmdbId}`}</p>
              <p className="text-sm text-muted-foreground">
                {new Date(log.createdAt).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}
              </p>
              <p className="mt-1">
                {ACTION_LABELS[log.action] ?? log.action}
                {log.rating && <> • ★ {log.rating}/5</>}
                {log.commentAdded && <> • Commentaire ajouté</>}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
