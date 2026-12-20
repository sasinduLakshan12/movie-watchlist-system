/**
 * Computes dashboard and analytics statistics from stored movie records.
 */
export function computeStatistics(movies) {
  const totalMovies = movies.length
  const watchedMovies = movies.filter((m) => m.status === 'WATCHED')
  const plannedMovies = movies.filter((m) => m.status === 'PLANNED')
  const watchingMovies = movies.filter((m) => m.status === 'WATCHING')
  const favoriteMovies = movies.filter((m) => Boolean(m.isFavorite))

  const ratedMovies = movies.filter(
    (m) => typeof m.rating === 'number' && !Number.isNaN(m.rating)
  )
  const averageRating =
    ratedMovies.length > 0
      ? Number(
          (
            ratedMovies.reduce((sum, m) => sum + m.rating, 0) / ratedMovies.length
          ).toFixed(1)
        )
      : 0

  const totalWatchTimeMinutes = watchedMovies.reduce(
    (sum, m) => sum + (typeof m.duration === 'number' && m.duration > 0 ? m.duration : 0),
    0
  )

  // Genre distribution
  const genreMap = new Map()
  for (const movie of movies) {
    const genre = movie.genre || 'Uncategorized'
    const entry = genreMap.get(genre) || {
      genre,
      count: 0,
      watchedCount: 0,
      watchTimeMinutes: 0,
      ratingSum: 0,
      ratingCount: 0,
    }
    entry.count += 1
    if (movie.status === 'WATCHED') {
      entry.watchedCount += 1
      entry.watchTimeMinutes += movie.duration || 0
    }
    if (typeof movie.rating === 'number') {
      entry.ratingSum += movie.rating
      entry.ratingCount += 1
    }
    genreMap.set(genre, entry)
  }

  const genreDistribution = Array.from(genreMap.values())
    .map((entry) => ({
      genre: entry.genre,
      count: entry.count,
      watchedCount: entry.watchedCount,
      watchTimeMinutes: entry.watchTimeMinutes,
      averageRating:
        entry.ratingCount > 0
          ? Number((entry.ratingSum / entry.ratingCount).toFixed(1))
          : 0,
    }))
    .sort((a, b) => b.count - a.count)

  // Viewing activity grouped by YYYY-MM of watchedDate
  const activityMap = new Map()
  for (const movie of watchedMovies) {
    const dateKey = movie.watchedDate || movie.addedDate
    if (!dateKey || dateKey.length < 7) continue
    const month = dateKey.slice(0, 7)
    const entry = activityMap.get(month) || {
      month,
      watched: 0,
      minutes: 0,
    }
    entry.watched += 1
    entry.minutes += movie.duration || 0
    activityMap.set(month, entry)
  }

  const viewingActivity = Array.from(activityMap.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  )

  // Rating distribution (1..10)
  const ratingCounts = Array.from({ length: 10 }, (_, idx) => ({
    rating: String(idx + 1),
    count: 0,
  }))
  for (const movie of ratedMovies) {
    const bucket = Math.min(10, Math.max(1, Math.round(movie.rating)))
    ratingCounts[bucket - 1].count += 1
  }

  // Status breakdown
  const statusBreakdown = [
    { status: 'WATCHED', label: 'Watched', count: watchedMovies.length },
    { status: 'WATCHING', label: 'Watching', count: watchingMovies.length },
    { status: 'PLANNED', label: 'Planned', count: plannedMovies.length },
  ]

  return {
    totalMovies,
    watchedCount: watchedMovies.length,
    plannedCount: plannedMovies.length,
    watchingCount: watchingMovies.length,
    watchlistCount: plannedMovies.length + watchingMovies.length,
    favoritesCount: favoriteMovies.length,
    ratedCount: ratedMovies.length,
    averageRating,
    totalWatchTimeMinutes,
    totalWatchTimeHours: Number((totalWatchTimeMinutes / 60).toFixed(1)),
    genreDistribution,
    viewingActivity,
    ratingDistribution: ratingCounts,
    statusBreakdown,
  }
}
