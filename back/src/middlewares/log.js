import { prisma } from '../db.js'

export function logFavoriteAction(req, res, next) {
  res.on('finish', async () => {
    if (req.method === 'POST' && res.statusCode === 201) {
      try {
        await prisma.log.create({
          data: {
            userId: req.userId, action: 'FAVORITE_ADDED', tmdbId: req.body.tmdbId, type: req.body.type,
            rating: req.body.rating,
            commentAdded: Boolean(req.body.comment),
          },
        })
      } catch (err) {
        console.error('Log non enregistré :', err.message)
      }
    }
  })
  next()
}

//route DELETE
export async function logFavoriteRemoved(req, res, next) {
  if (req.method !== 'DELETE') return next()

  // On cherche le favori AVANT qu'il soit supprimé, pour savoir quel film c'est
 
  const id = parseInt(req.path.split('/')[1], 10)
  let favorite = null
  try {
    favorite = await prisma.favorite.findFirst({ where: { id, userId: req.userId } })
  } catch {
    // id invalide ou erreur : on laisse la route gérer
  }

  res.on('finish', async () => {
    if (res.statusCode === 204 && favorite) {
      try {
        await prisma.log.create({
          data: { userId: req.userId, action: 'FAVORITE_REMOVED', tmdbId: favorite.tmdbId, type: favorite.type },
        })
      } catch (err) {
        console.error('Log non enregistré :', err.message)
      }
    }
  })
  next()
}

//ajout d'une note existera 
export function logRatingAdded(req, res, next) {
  next()
}

//ajout d'un commentaire existera 
export function logCommentAdded(req, res, next) {
  next()
}

// A faire quand la case "vu" existera 
export function logWatched(req, res, next) {
  next()
}
