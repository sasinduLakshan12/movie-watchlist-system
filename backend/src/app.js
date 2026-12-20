import express from 'express'
import cors from 'cors'
import { createMovieStore } from './storage/movieStore.js'
import { createMoviesRouter } from './routes/movies.js'
import { createStatisticsRouter } from './routes/statistics.js'

export function createApp({ dataFilePath } = {}) {
  const app = express()
  const store = createMovieStore(dataFilePath)

  app.use(cors())
  app.use(express.json({ limit: '1mb' }))

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'movie-watchlist-api' })
  })

  app.use('/api/movies', createMoviesRouter(store))
  app.use('/api/statistics', createStatisticsRouter(store))

  // 404 handler for unknown API routes
  app.use((req, res) => {
    res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found.` })
  })

  // Centralized error handler (including malformed JSON body)
  app.use((err, req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON request body.' })
    }
    console.error('Unhandled backend error:', err)
    res.status(500).json({ error: 'Internal server error.' })
  })

  return { app, store }
}
