import { useMemo, useState } from 'react'
import { Eye, Star, Calendar, Edit3, Search } from 'lucide-react'
import { Link } from 'react-router-dom'
import MoviePoster from '../../components/MoviePoster'
import EmptyState from '../../components/EmptyState'
import { useMovies } from '../../context/MovieContext'

export default function Watched() {
  const { movies, openEditModal, openCreateModal } = useMovies()
  const [search, setSearch] = useState('')

  const watchedMovies = useMemo(() => {
    const q = search.trim().toLowerCase()
    return movies
      .filter((m) => {
        if (m.status !== 'WATCHED') return false
        if (q && !m.title.toLowerCase().includes(q)) return false
        return true
      })
      .sort((a, b) =>
        (b.watchedDate || b.addedDate || '').localeCompare(
          a.watchedDate || a.addedDate || ''
        )
      )
  }, [movies, search])

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
            Watch History
          </p>
          <h1 className="mt-2 text-3xl font-bold">Watched Movies</h1>
          <p className="mt-1 text-sm text-gray-400">
            {watchedMovies.length} completed{' '}
            {watchedMovies.length === 1 ? 'title' : 'titles'} with ratings and reviews.
          </p>
        </div>

        <div className="flex w-full items-center gap-2 rounded-xl border border-white/10 bg-[#1A2638] px-4 py-2.5 sm:w-72">
          <Search size={17} className="text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search watched history..."
            className="w-full bg-transparent text-sm text-white outline-none"
          />
        </div>
      </div>

      {watchedMovies.length === 0 ? (
        <EmptyState
          icon={Eye}
          title="No watched movies yet"
          description="Once you finish watching a movie, mark it as Watched to track your completion date, rating, and review."
          actionLabel="Add Movie"
          onAction={openCreateModal}
        />
      ) : (
        <div className="space-y-4">
          {watchedMovies.map((movie) => (
            <div
              key={movie.id}
              className="flex flex-col gap-5 rounded-2xl border border-white/5 bg-[#1A2638] p-5 sm:flex-row"
            >
              <Link
                to={`/movies/${movie.id}`}
                className="h-44 w-32 shrink-0 overflow-hidden rounded-xl bg-[#243044]"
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
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link
                        to={`/movies/${movie.id}`}
                        className="text-xl font-bold text-white hover:text-[#E50914]"
                      >
                        {movie.title}
                      </Link>
                      <p className="mt-1 text-xs text-gray-400">
                        {movie.genre} • {movie.releaseYear}
                        {movie.director ? ` • Directed by ${movie.director}` : ''}
                        {movie.duration ? ` • ${movie.duration} min` : ''}
                      </p>
                    </div>

                    {typeof movie.rating === 'number' ? (
                      <div className="flex items-center gap-1.5 rounded-xl bg-[#FACC15]/15 px-3 py-1.5 text-sm font-bold text-[#FACC15]">
                        <Star size={15} fill="currentColor" />
                        {movie.rating}/10
                      </div>
                    ) : (
                      <span className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-gray-400">
                        Not rated
                      </span>
                    )}
                  </div>

                  {movie.review ? (
                    <p className="mt-4 rounded-xl border border-white/5 bg-[#101827]/60 p-3.5 text-sm leading-relaxed text-gray-300">
                      "{movie.review}"
                    </p>
                  ) : (
                    <p className="mt-4 text-xs italic text-gray-500">
                      No personal review written yet.
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-3">
                  <span className="flex items-center gap-1.5 text-xs text-gray-400">
                    <Calendar size={14} className="text-emerald-400" />
                    Watched on: {movie.watchedDate || 'Date not set'}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(movie)}
                      className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#243044] px-3 py-1.5 text-xs font-medium text-gray-200 transition hover:bg-white/10"
                    >
                      <Edit3 size={13} /> Rate / Review
                    </button>
                    <Link
                      to={`/movies/${movie.id}`}
                      className="rounded-lg bg-[#E50914] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
