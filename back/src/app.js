import 'dotenv/config'
import fs from 'node:fs'
import express from 'express'
import cors from 'cors'
import YAML from 'yaml'
import swaggerUi from 'swagger-ui-express'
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

// Documentation de l'API : lit back/openapi.yaml et l'affiche sur http://localhost:3000/docs
const openapi = YAML.parse(fs.readFileSync(new URL('../openapi.yaml', import.meta.url), 'utf8'))
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi))

export default app