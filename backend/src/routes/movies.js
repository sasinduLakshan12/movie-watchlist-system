import express from 'express'
import { validateMoviePayload } from '../utils/validation.js'

export function createMoviesRouter(store) {
  const router = express.Router()

  // GET /api/movies — list movies with optional search and filters
  router.get('/', async (req, res, next) => {
    try {
      let movies = await store.readAll()

      const { search, genre, year, status, minRating, favorite, sort } = req.query

      if (search && String(search).trim() !== '') {
        const q = String(search).trim().toLowerCase()
        movies = movies.filter(
          (m) =>
            m.title?.toLowerCase().includes(q) ||
            m.director?.toLowerCase().includes(q) ||
            m.genre?.toLowerCase().includes(q)
        )
      }

      if (genre && genre !== 'ALL') {
        const targetGenre = String(genre).trim().toLowerCase()
        movies = movies.filter((m) => m.genre?.toLowerCase() === targetGenre)
      }

      if (year && year !== 'ALL') {
        const targetYear = Number(year)
        if (!Number.isNaN(targetYear)) {
          movies = movies.filter((m) => Number(m.releaseYear) === targetYear)
        }
      }

      if (status && status !== 'ALL') {
        const targetStatus = String(status).toUpperCase()
        if (targetStatus === 'WATCHLIST') {
          movies = movies.filter(
            (m) => m.status === 'PLANNED' || m.status === 'WATCHING'
          )
        } else {
          movies = movies.filter((m) => m.status === targetStatus)
        }
      }

      if (minRating !== undefined && minRating !== '' && minRating !== 'ALL') {
        const min = Number(minRating)
        if (!Number.isNaN(min)) {
          movies = movies.filter(
            (m) => typeof m.rating === 'number' && m.rating >= min
          )
        }
      }

      if (favorite === 'true') {
        movies = movies.filter((m) => Boolean(m.isFavorite))
      } else if (favorite === 'false') {
        movies = movies.filter((m) => !m.isFavorite)
      }

      if (sort) {
        movies = [...movies]
        switch (sort) {
          case 'title_asc':
            movies.sort((a, b) => a.title.localeCompare(b.title))
            break
          case 'rating_desc':
            movies.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1))
            break
          case 'rating_asc':
            movies.sort((a, b) => (a.rating ?? 99) - (b.rating ?? 99))
            break
          case 'year_desc':
            movies.sort((a, b) => (b.releaseYear ?? 0) - (a.releaseYear ?? 0))
            break
          case 'oldest':
            movies.sort((a, b) =>
              (a.addedDate || '').localeCompare(b.addedDate || '')
            )
            break
          case 'newest':
          default:
            movies.sort((a, b) =>
              (b.addedDate || '').localeCompare(a.addedDate || '')
            )
            break
        }
      }

      res.json(movies)
    } catch (err) {
      next(err)
    }
  })

  // GET /api/movies/:id — retrieve a single movie
  router.get('/:id', async (req, res, next) => {
    try {
      const movie = await store.findById(req.params.id)
      if (!movie) {
        return res.status(404).json({ error: 'Movie not found.' })
      }
      res.json(movie)
    } catch (err) {
      next(err)
    }
  })

  // POST /api/movies — create a movie
  router.post('/', async (req, res, next) => {
    try {
      const { errors, data } = validateMoviePayload(req.body, { isUpdate: false })
      if (errors.length > 0) {
        return res.status(400).json({ error: errors[0], details: errors })
      }
      const created = await store.create(data)
      res.status(201).json(created)
    } catch (err) {
      next(err)
    }
  })

  // PUT /api/movies/:id — update movie details, status, rating, review, or favorite
  router.put('/:id', async (req, res, next) => {
    try {
      const existing = await store.findById(req.params.id)
      if (!existing) {
        return res.status(404).json({ error: 'Movie not found.' })
      }
      const { errors, data } = validateMoviePayload(req.body, {
        isUpdate: true,
        existing,
      })
      if (errors.length > 0) {
        return res.status(400).json({ error: errors[0], details: errors })
      }
      const updated = await store.update(req.params.id, data)
      res.json(updated)
    } catch (err) {
      next(err)
    }
  })

  // DELETE /api/movies/:id — remove a movie
  router.delete('/:id', async (req, res, next) => {
    try {
      const removed = await store.remove(req.params.id)
      if (!removed) {
        return res.status(404).json({ error: 'Movie not found.' })
      }
      res.json({ message: 'Movie deleted successfully.', movie: removed })
    } catch (err) {
      next(err)
    }
  })

  return router
}
