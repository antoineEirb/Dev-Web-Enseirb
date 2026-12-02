import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import authRouter, { requireAuth } from './auth.js'
import moviesRouter from './routes/movies.routes.js'
import favoritesRouter from './routes/favorites.routes.js'
import logRouter from './routes/log.routes.js'
import { logFavoriteAction, logFavoriteRemoved } from './middlewares/log.js'

const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())


app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/auth', authRouter)
app.use('/api/me/favorites', requireAuth, logFavoriteAction, logFavoriteRemoved, favoritesRouter)
app.use('/api/me/log', requireAuth, logRouter)
app.use('/movies', moviesRouter)


const port = process.env.PORT || 3000
app.listen(port, () => console.log(`API sur http://localhost:${port}`))