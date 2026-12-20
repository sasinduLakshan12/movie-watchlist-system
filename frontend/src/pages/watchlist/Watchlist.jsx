import { useMemo, useState } from 'react'
import { Bookmark, Eye, Play, Trash2, Search, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import MoviePoster from '../../components/MoviePoster'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import ConfirmDialog from '../../components/ConfirmDialog'
import { useMovies } from '../../context/MovieContext'

export default function Watchlist() {
  const { movies, updateStatus, deleteMovie, openCreateModal } = useMovies()
  const [tab, setTab] = useState('ALL')
  const [search, setSearch] = useState('')
  const [movieToDelete, setMovieToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const watchlistMovies = useMemo(() => {
    const q = search.trim().toLowerCase()
    return movies.filter((m) => {
      if (m.status !== 'PLANNED' && m.status !== 'WATCHING') return false
      if (tab !== 'ALL' && m.status !== tab) return false
      if (q && !m.title.toLowerCase().includes(q)) return false
      return true
    })
  }, [movies, tab, search])

  const plannedCount = movies.filter((m) => m.status === 'PLANNED').length
  const watchingCount = movies.filter((m) => m.status === 'WATCHING').length

  const handleConfirmDelete = async () => {
    if (!movieToDelete) return
    setDeleting(true)
    try {
      await deleteMovie(movieToDelete.id)
      setMovieToDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
            Up Next
          </p>
          <h1 className="mt-2 text-3xl font-bold">My Watchlist</h1>
          <p className="mt-1 text-sm text-gray-400">
            Organize movies you plan to watch or are currently watching.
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

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2 rounded-xl border border-white/10 bg-[#1A2638] p-1">
          {[
            { key: 'ALL', label: `All (${plannedCount + watchingCount})` },
            { key: 'WATCHING', label: `Watching (${watchingCount})` },
            { key: 'PLANNED', label: `Planned (${plannedCount})` },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                tab === item.key
                  ? 'bg-[#E50914] text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-[#1A2638] px-4 py-2.5 sm:w-72">
          <Search size={17} className="text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter watchlist..."
            className="w-full bg-transparent text-sm text-white outline-none"
          />
        </div>
      </div>

      {watchlistMovies.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Your watchlist is clear"
          description="Add movies you want to watch later or move titles back to Planned."
          actionLabel="Add to Watchlist"
          onAction={openCreateModal}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {watchlistMovies.map((movie) => (
            <div
              key={movie.id}
              className="flex gap-4 rounded-2xl border border-white/5 bg-[#1A2638] p-4 transition hover:border-white/15"
            >
              <Link
                to={`/movies/${movie.id}`}
                className="h-36 w-24 shrink-0 overflow-hidden rounded-xl bg-[#243044]"
              >
                <MoviePoster
                  src={movie.posterUrl}
                  title={movie.title}
                  genre={movie.genre}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/movies/${movie.id}`}
                      className="truncate text-base font-bold text-white hover:text-[#E50914]"
                    >
                      {movie.title}
                    </Link>
                    <StatusBadge status={movie.status} />
                  </div>

                  <p className="mt-1 text-xs text-gray-400">
                    {movie.genre} • {movie.releaseYear}
                    {movie.duration ? ` • ${movie.duration} min` : ''}
                  </p>

                  {movie.description && (
                    <p className="mt-2 line-clamp-2 text-xs text-gray-400">
                      {movie.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {movie.status === 'PLANNED' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(movie, 'WATCHING')}
                      className="flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/25"
                    >
                      <Play size={13} /> Start Watching
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => updateStatus(movie, 'WATCHED')}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                  >
                    <Eye size={13} /> Mark Watched
                  </button>

                  <button
                    type="button"
                    onClick={() => setMovieToDelete(movie)}
                    aria-label={`Remove ${movie.title}`}
                    className="ml-auto rounded-lg p-1.5 text-gray-400 transition hover:bg-red-500/15 hover:text-red-400"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(movieToDelete)}
        title="Remove Movie"
        message={`Are you sure you want to delete "${movieToDelete?.title}" from your collection?`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setMovieToDelete(null)}
      />
    </div>
  )
}
