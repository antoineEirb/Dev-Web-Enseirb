# Dev-Web-Enseirb

## lancer le projet 

Prérequis : Node.js 22.18+ et une clé d'API TMDB.

- `cp back/.env.example back/.env` : créer le fichier d'environnement, puis y remplir `JWT_SECRET`, `JWT_REFRESH_SECRET` et `TMDB_API_KEY`
(pour remplir les valeurs de jwt faire `openssl rand -hex 32`)
- `npm run setup` : installer les dépendances, créer la base et le compte de démo
- `npm run dev` : lancer le front (http://localhost:5173) et l'API (http://localhost:3000)

Compte de démo : `alice@example.org` / `Passw0rd!`

Autres commandes : `npm run lint`, `npm test`, `npm run db:reset -w back` (vide et recrée la base).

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
- `back/src/` : l'API Express (`index.js` est le point d'entrée), les routes commencent par `/api`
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
