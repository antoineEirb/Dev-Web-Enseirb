# Dev-Web-Enseirb

## lancer le projet 

Prérequis : Node.js 22.18+ et une clé d'API TMDB.

- `cp back/.env.example back/.env` : créer le fichier d'environnement, puis y remplir `JWT_SECRET`, `JWT_REFRESH_SECRET` et `TMDB_API_KEY`
(pour remplir les valeurs de jwt faire `openssl rand -hex 32`)
- `npm run setup` : installer les dépendances, créer la base et le compte de démo
- `npm run dev` : lancer le front (http://localhost:5173) et l'API (http://localhost:3000)

Compte de démo : `alice@example.org` / `Passw0rd!`

Autres commandes : `npm run lint`, `npm test`, `npm run db:reset -w back` (vide et recrée la base).

## documentation de l'API

- Page web interactive (Swagger UI) : http://localhost:3000/docs (l'API doit être lancée)
  - « Try it out » permet d'essayer une route directement depuis la page
  - pour les routes protégées : se connecter avec `POST /api/auth/login`, copier l'`accessToken`, puis cliquer sur « Authorize »
- Fichier source : `back/openapi.yaml` (format OpenAPI 3). À mettre à jour quand une route est ajoutée ou modifiée.

## architecture

```
Navigateur ──▶ Front React (Vite, :5173) ──HTTP/JSON──▶ API Express (:3000) ──Prisma──▶ SQLite (back/dev.db)
                                                              │
                                                              └──▶ API TMDB (films, affiches)
```

- **Front** (`front/src/`) : React, React Router, appels au back dans `lib/` (`api.js`, `movies.js`, `myMovies.js`)
- **Back** (`back/src/`) : Express
  - `index.js` : point d'entrée, démarre le serveur
  - `app.js` : crée l'application Express, branche les routes, les middlewares et la page `/docs`
  - `routes/` : les routes HTTP (favoris, vu, films, historique) ; `auth.js` : authentification JWT
  - `services/` : l'accès à la base (Prisma) et à TMDB
  - `middlewares/log.js` : enregistre l'historique d'activité (favoris, vu, note, commentaire)
- **Base** : SQLite via Prisma (`back/prisma/schema.prisma`) : `User`, `Favorite`, `View`, `Log`
- **API externe** : TMDB, appelée uniquement par le back (la clé reste secrète dans `back/.env`)

Routes principales :

| Préfixe | Rôle | Connexion |
|---|---|---|
| `/api/auth` | inscription, connexion, tokens | non (sauf `/me`) |
| `/me/favorites` | favoris | oui |
| `/me/views` | films vus, note, commentaire | oui |
| `/api/me/log` | historique d'activité (page Profil) | oui |
| `/movies` | recherche, films populaires, genres, détails | non |
| `/docs` | documentation de l'API | non |

## migrer la base

Après une modification de `back/prisma/schema.prisma` :

1. `npm run db:migrate -w back -- --name nom_de_la_migration` : crée et applique la migration (à commiter avec le schéma)
2. `npm run db:generate -w back` : régénère le client Prisma

Après un `git pull` qui contient de nouvelles migrations : 
`npm run db:migrate -w back` puis `npm run db:generate -w back` 

Si Prisma signale un conflit entre `dev.db` et les migrations : `npm run db:reset -w back` (supprime les données locales).

## Lancer les tests

Se placer dans le dossier `/back`

1. `npm run test` : Lancer les tests
2. `npm run test:coverage` : Lancer les tests avec le rapport de couverture

Le tableau de couverture s'affiche dans le terminal. Le rapport détaillé (lignes couvertes et non couvertes) est généré dans `back/coverage/index.html` :
Lancer la commande `start coverage/index.html` dans le dossier `/back` pour les afficher.

## où modifier quoi

- `front/src/` : le front React (`App.jsx` est le composant racine)
- `back/src/` : l'API Express (`index.js` démarre le serveur, `app.js` déclare les routes) ; les préfixes des routes sont listés dans la section « architecture »
- `back/prisma/schema.prisma` : les modèles de la base ; après une modification, lancer `npm run db:migrate -w back` puis `npm run db:generate -w back`
- `back/prisma/seed.js` : les données de démo
- `back/.env` : les secrets locaux (jamais commité) ; toute nouvelle variable va aussi dans `back/.env.example`

---

Matériel d’enseignement pour le module de développement web (R&I, 2A).

## Contenu

- `ProjetWeb.md` : sujet détaillé du projet SeenFlix.
- `ProjetWeb.pdf` : version PDF du sujet (à télécharger / consulter).

## Projet des étudiants

Chaque trinôme doit créer **son propre dépôt** pour développer le projet SeenFlix  
et ajouter `@Systemofalam` comme collaboratrice.
