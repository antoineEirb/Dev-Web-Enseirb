import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import authRouter, { requireAuth } from './auth.js'
import moviesRouter from './routes/movies.routes.js'
import favoritesRouter from './routes/favorites.routes.js'
import viewsRouter from './routes/views.routes.js'
import logRouter from './routes/log.routes.js'
import { logFavoriteAction, logFavoriteRemoved, logWatched, logRatingAdded, logCommentAdded } from './middlewares/log.js'

const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/auth', authRouter)
app.use('/me/favorites', requireAuth, logFavoriteAction, logFavoriteRemoved, favoritesRouter)
app.use('/me/views', requireAuth, logWatched, logRatingAdded, logCommentAdded, viewsRouter)
app.use('/api/me/log', requireAuth, logRouter)
app.use('/movies', moviesRouter)

export default app