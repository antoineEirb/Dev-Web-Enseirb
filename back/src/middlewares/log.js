import { prisma } from '../db.js'

export function logFavoriteAction(req, res, next) {
  res.on('finish', async () => {
    if (req.method === 'POST' && res.statusCode === 201) {
      try {
        await prisma.log.create({
          data: { userId: req.userId, action: 'FAVORITE_ADDED', tmdbId: req.body.tmdbId, type: req.body.type },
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

// Pour un PATCH /me/views/<id> : on retrouve le « vu » AVANT la modification, pour savoir quel film c'est.
async function findView(req) {
  if (req.foundView === undefined) {
    const id = parseInt(req.path.split('/')[1], 10)
    try {
      req.foundView = await prisma.view.findFirst({ where: { id, userId: req.userId } })
    } catch {
      req.foundView = null // id invalide ou erreur : on laisse la route gérer
    }
  }
  return req.foundView
}

//ajout d'une note
export async function logRatingAdded(req, res, next) {
  const rating = req.body?.rating
  if (req.method !== 'PATCH' || typeof rating !== 'number') return next() // pas de log si la note est effacée (null)

  const view = await findView(req)
  res.on('finish', async () => {
    if (res.statusCode === 204 && view) {
      try {
        await prisma.log.create({
          data: { userId: req.userId, action: 'RATING_ADDED', tmdbId: view.tmdbId, type: view.type, rating },
        })
      } catch (err) {
        console.error('Log non enregistré :', err.message)
      }
    }
  })
  next()
}

//ajout d'un commentaire
export async function logCommentAdded(req, res, next) {
  const comment = req.body?.comment
  if (req.method !== 'PATCH' || typeof comment !== 'string' || !comment.trim()) return next() // pas de log si effacé

  const view = await findView(req)
  res.on('finish', async () => {
    if (res.statusCode === 204 && view) {
      try {
        await prisma.log.create({
          data: { userId: req.userId, action: 'COMMENT_ADDED', tmdbId: view.tmdbId, type: view.type, commentAdded: true },
        })
      } catch (err) {
        console.error('Log non enregistré :', err.message)
      }
    }
  })
  next()
}

//la case "vu"
export async function logWatched(req, res, next) {
  const isPost = req.method === 'POST' // 1er clic sur l'œil : création du « vu »
  const isPatch = req.method === 'PATCH' && typeof req.body?.watched === 'boolean' // clics suivants
  if (!isPost && !isPatch) return next()

  const view = isPatch ? await findView(req) : null
  res.on('finish', async () => {
    let data = null
    if (isPost && res.statusCode === 201) {
      data = {
        action: 'WATCHED', tmdbId: req.body.tmdbId, type: req.body.type,
        rating: req.body.rating, commentAdded: Boolean(req.body.comment),
      }
    }
    if (isPatch && res.statusCode === 204 && view) {
      data = { action: req.body.watched ? 'WATCHED' : 'UNWATCHED', tmdbId: view.tmdbId, type: view.type }
    }
    if (!data) return
    try {
      await prisma.log.create({ data: { userId: req.userId, ...data } })
    } catch (err) {
      console.error('Log non enregistré :', err.message)
    }
  })
  next()
}
