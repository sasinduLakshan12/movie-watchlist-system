import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { movieApi, extractErrorMessage } from '../services/api'

const MovieContext = createContext(null)

export function MovieProvider({ children }) {
  const [movies, setMovies] = useState([])
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [globalSearch, setGlobalSearch] = useState('')
  const [toast, setToast] = useState(null)
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'create',
    movie: null,
  })

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  const refreshAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [movieList, statsData] = await Promise.all([
        movieApi.list(),
        movieApi.getStatistics(),
      ])
      setMovies(movieList)
      setStatistics(statsData)
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load movies from server.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshAll()
  }, [refreshAll])

  const openCreateModal = useCallback(() => {
    setModalState({ isOpen: true, mode: 'create', movie: null })
  }, [])

  const openEditModal = useCallback((movie) => {
    setModalState({ isOpen: true, mode: 'edit', movie })
  }, [])

  const closeModal = useCallback(() => {
    setModalState({ isOpen: false, mode: 'create', movie: null })
  }, [])

  const refreshStatistics = useCallback(async () => {
    try {
      const statsData = await movieApi.getStatistics()
      setStatistics(statsData)
    } catch {
      // Non-blocking stats refresh
    }
  }, [])

  const createMovie = useCallback(
    async (payload) => {
      const created = await movieApi.create(payload)
      setMovies((prev) => [created, ...prev])
      await refreshStatistics()
      showToast(`"${created.title}" added to your collection.`)
      return created
    },
    [refreshStatistics, showToast]
  )

  const updateMovie = useCallback(
    async (id, payload) => {
      const updated = await movieApi.update(id, payload)
      setMovies((prev) =>
        prev.map((m) => (String(m.id) === String(id) ? updated : m))
      )
      await refreshStatistics()
      showToast(`"${updated.title}" updated.`)
      return updated
    },
    [refreshStatistics, showToast]
  )

  const deleteMovie = useCallback(
    async (id) => {
      const target = movies.find((m) => String(m.id) === String(id))
      await movieApi.remove(id)
      setMovies((prev) => prev.filter((m) => String(m.id) !== String(id)))
      await refreshStatistics()
      showToast(
        target ? `"${target.title}" removed.` : 'Movie removed.',
        'info'
      )
    },
    [movies, refreshStatistics, showToast]
  )

  const toggleFavorite = useCallback(
    async (movie) => {
      try {
        const updated = await movieApi.update(movie.id, {
          isFavorite: !movie.isFavorite,
        })
        setMovies((prev) =>
          prev.map((m) => (String(m.id) === String(movie.id) ? updated : m))
        )
        await refreshStatistics()
        showToast(
          updated.isFavorite
            ? `Added "${updated.title}" to favorites.`
            : `Removed "${updated.title}" from favorites.`
        )
        return updated
      } catch (err) {
        showToast(extractErrorMessage(err), 'error')
        throw err
      }
    },
    [refreshStatistics, showToast]
  )

  const updateStatus = useCallback(
    async (movie, status) => {
      try {
        const updated = await movieApi.update(movie.id, { status })
        setMovies((prev) =>
          prev.map((m) => (String(m.id) === String(movie.id) ? updated : m))
        )
        await refreshStatistics()
        showToast(`"${updated.title}" marked as ${status.toLowerCase()}.`)
        return updated
      } catch (err) {
        showToast(extractErrorMessage(err), 'error')
        throw err
      }
    },
    [refreshStatistics, showToast]
  )

  const value = {
    movies,
    statistics,
    loading,
    error,
    toast,
    globalSearch,
    setGlobalSearch,
    modalState,
    openCreateModal,
    openEditModal,
    closeModal,
    refreshAll,
    createMovie,
    updateMovie,
    deleteMovie,
    toggleFavorite,
    updateStatus,
    showToast,
  }

  return <MovieContext.Provider value={value}>{children}</MovieContext.Provider>
}

export function useMovies() {
  const ctx = useContext(MovieContext)
  if (!ctx) {
    throw new Error('useMovies must be used within a MovieProvider')
  }
  return ctx
}
