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
export function logFavoriteRemoved(req, res, next) {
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
