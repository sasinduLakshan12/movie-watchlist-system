import express from 'express'
import { computeStatistics } from '../utils/statistics.js'

export function createStatisticsRouter(store) {
  const router = express.Router()

  // GET /api/statistics — return calculated viewing statistics
  router.get('/', async (req, res, next) => {
    try {
      const movies = await store.readAll()
      const stats = computeStatistics(movies)
      res.json(stats)
    } catch (err) {
      next(err)
    }
  })

  return router
}
