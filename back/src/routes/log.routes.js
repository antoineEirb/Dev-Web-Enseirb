import { Router } from 'express'
import { prisma } from '../db.js'
import { getMovieInfo } from '../services/movieInfo.service.js'

const router = Router()

// GET /api/me/log : historique des actions de l'utilisateur connecté, avec titre et affiche
router.get('/', async (req, res) => {
  try {
    const logs = await prisma.log.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    })
    // Un film à la fois
    const logsWithInfo = []
    for (const log of logs) {
      logsWithInfo.push({ ...log, ...(await getMovieInfo(log.tmdbId, log.type)) })
    }
    return res.status(200).json(logsWithInfo)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: { message: 'Erreur serveur', code: 'INTERNAL_ERROR' } })
  }
})

export default router
