import { useMemo, useState } from 'react'
import { Search, Plus, RotateCcw, Film } from 'lucide-react'
import MovieCard from '../../components/MovieCard'
import EmptyState from '../../components/EmptyState'
import { useMovies } from '../../context/MovieContext'

export default function AllMovies() {
  const { movies, loading, globalSearch, setGlobalSearch, openCreateModal } =
    useMovies()

  const [genreFilter, setGenreFilter] = useState('ALL')
  const [yearFilter, setYearFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [ratingFilter, setRatingFilter] = useState('ALL')
  const [sortBy, setSortBy] = useState('newest')

  const genres = useMemo(() => {
    const set = new Set(movies.map((m) => m.genre).filter(Boolean))
    return Array.from(set).sort()
  }, [movies])

  const years = useMemo(() => {
    const set = new Set(movies.map((m) => m.releaseYear).filter(Boolean))
    return Array.from(set).sort((a, b) => b - a)
  }, [movies])

  const filteredMovies = useMemo(() => {
    const q = globalSearch.trim().toLowerCase()

    const list = movies.filter((m) => {
      if (q) {
        const match =
          m.title?.toLowerCase().includes(q) ||
          m.director?.toLowerCase().includes(q) ||
          m.genre?.toLowerCase().includes(q)
        if (!match) return false
      }
      if (genreFilter !== 'ALL' && m.genre !== genreFilter) return false
      if (yearFilter !== 'ALL' && String(m.releaseYear) !== yearFilter)
        return false
      if (statusFilter !== 'ALL' && m.status !== statusFilter) return false
      if (ratingFilter !== 'ALL') {
        const min = Number(ratingFilter)
        if (typeof m.rating !== 'number' || m.rating < min) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'title_asc':
          return a.title.localeCompare(b.title)
        case 'rating_desc':
          return (b.rating ?? -1) - (a.rating ?? -1)
        case 'year_desc':
          return (b.releaseYear ?? 0) - (a.releaseYear ?? 0)
        case 'oldest':
          return (a.addedDate || '').localeCompare(b.addedDate || '')
        case 'newest':
        default:
          return (b.addedDate || '').localeCompare(a.addedDate || '')
      }
    })
  }, [
    movies,
    globalSearch,
    genreFilter,
    yearFilter,
    statusFilter,
    ratingFilter,
    sortBy,
  ])

  const hasActiveFilters =
    globalSearch.trim() !== '' ||
    genreFilter !== 'ALL' ||
    yearFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    ratingFilter !== 'ALL'

  const resetFilters = () => {
    setGlobalSearch('')
    setGenreFilter('ALL')
    setYearFilter('ALL')
    setStatusFilter('ALL')
    setRatingFilter('ALL')
    setSortBy('newest')
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
            Your Collection
          </p>
          <h1 className="mt-2 text-3xl font-bold">All Movies</h1>
          <p className="mt-1 text-sm text-gray-400">
            {filteredMovies.length} of {movies.length} movies shown
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <Plus size={18} /> Add Movie
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/5 bg-[#1A2638] p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#101827] px-3.5 py-2.5 sm:col-span-2">
          <Search size={17} className="shrink-0 text-gray-400" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search by title, director..."
            className="w-full bg-transparent text-sm text-white outline-none"
          />
        </div>

        <select
          aria-label="Filter by genre"
          value={genreFilter}
          onChange={(e) => setGenreFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#101827] px-3 py-2.5 text-sm text-white outline-none focus:border-[#E50914]"
        >
          <option value="ALL">All Genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by year"
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#101827] px-3 py-2.5 text-sm text-white outline-none focus:border-[#E50914]"
        >
          <option value="ALL">All Years</option>
          {years.map((y) => (
            <option key={y} value={String(y)}>
              {y}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#101827] px-3 py-2.5 text-sm text-white outline-none focus:border-[#E50914]"
        >
          <option value="ALL">All Statuses</option>
          <option value="PLANNED">Planned</option>
          <option value="WATCHING">Watching</option>
          <option value="WATCHED">Watched</option>
        </select>

        <select
          aria-label="Filter by minimum rating"
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#101827] px-3 py-2.5 text-sm text-white outline-none focus:border-[#E50914]"
        >
          <option value="ALL">Any Rating</option>
          <option value="9">9+ Stars</option>
          <option value="8">8+ Stars</option>
          <option value="7">7+ Stars</option>
          <option value="5">5+ Stars</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <span>Sort by:</span>
          <select
            aria-label="Sort movies"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#1A2638] px-3 py-1.5 text-sm text-white outline-none"
          >
            <option value="newest">Recently Added</option>
            <option value="oldest">Oldest Added</option>
            <option value="rating_desc">Highest Rated</option>
            <option value="year_desc">Release Year</option>
            <option value="title_asc">Title (A–Z)</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#1A2638] px-3 py-1.5 text-xs font-medium text-gray-300 transition hover:text-white"
          >
            <RotateCcw size={13} /> Reset Filters
          </button>
        )}
      </div>

      {loading && movies.length === 0 ? (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="aspect-[2/3] animate-pulse rounded-2xl bg-[#1A2638]"
            />
          ))}
        </div>
      ) : filteredMovies.length === 0 ? (
        <EmptyState
          icon={Film}
          title="No matching movies"
          description={
            hasActiveFilters
              ? 'No movies match your current search or filter criteria.'
              : 'Your collection is empty. Add your first movie to get started.'
          }
          actionLabel={hasActiveFilters ? 'Clear Filters' : 'Add Movie'}
          onAction={hasActiveFilters ? resetFilters : openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4">
          {filteredMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  )
}
