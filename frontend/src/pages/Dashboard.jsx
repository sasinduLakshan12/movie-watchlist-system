import {
  Film,
  Eye,
  Bookmark,
  Star,
  ArrowRight,
  Play,
  Plus,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import MovieCard from '../components/MovieCard'
import EmptyState from '../components/EmptyState'
import { useMovies } from '../context/MovieContext'

function Dashboard() {
  const { movies, statistics, loading, openCreateModal } = useMovies()

  const statCards = [
    {
      label: 'Total Movies',
      value: statistics?.totalMovies ?? movies.length,
      icon: Film,
      color: 'text-blue-400',
    },
    {
      label: 'Watched',
      value:
        statistics?.watchedCount ??
        movies.filter((m) => m.status === 'WATCHED').length,
      icon: Eye,
      color: 'text-emerald-400',
    },
    {
      label: 'Watchlist',
      value:
        statistics?.watchlistCount ??
        movies.filter((m) => m.status !== 'WATCHED').length,
      icon: Bookmark,
      color: 'text-purple-400',
    },
    {
      label: 'Average Rating',
      value:
        statistics?.averageRating > 0 ? `${statistics.averageRating}/10` : '—',
      icon: Star,
      color: 'text-[#FACC15]',
    },
  ]

  const featuredMovie =
    movies.find((m) => m.isFavorite && m.posterUrl) || movies[0] || null
  const recentMovies = movies.slice(0, 4)

  if (loading && movies.length === 0) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl bg-[#1A2638]"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-[#1A2638]" />
      </div>
    )
  }

  return (
    <div className="space-y-9">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
            Welcome Back
          </p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">
            Your Movie Collection
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Organize your watchlist, rate what you watch, and track your viewing history.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="flex w-fit items-center gap-2 rounded-xl bg-[#E50914] px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <Plus size={18} />
          Add New Movie
        </button>
      </section>

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/5 bg-[#1A2638] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-400 md:text-sm">{stat.label}</p>
                <Icon className={stat.color} size={20} />
              </div>
              <h2 className="mt-4 text-2xl font-bold md:text-3xl">
                {stat.value}
              </h2>
            </div>
          )
        })}
      </section>

      {featuredMovie && (
        <section className="relative min-h-[280px] overflow-hidden rounded-2xl border border-white/5 bg-[#243044] md:min-h-[330px]">
          {featuredMovie.posterUrl && (
            <img
              src={featuredMovie.posterUrl}
              alt={featuredMovie.title}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-r from-[#101827] via-[#101827]/85 to-transparent" />

          <div className="relative z-10 flex min-h-[280px] max-w-xl flex-col justify-center p-7 md:min-h-[330px] md:p-12">
            <span className="text-xs font-bold tracking-widest text-[#E50914]">
              FEATURED IN YOUR LIBRARY
            </span>

            <h2 className="mt-3 text-3xl font-extrabold md:text-5xl">
              {featuredMovie.title}
            </h2>

            <p className="mt-2 text-xs font-medium text-gray-400">
              {featuredMovie.genre} • {featuredMovie.releaseYear}
              {featuredMovie.duration ? ` • ${featuredMovie.duration} min` : ''}
            </p>

            {featuredMovie.description && (
              <p className="mt-4 line-clamp-3 text-sm leading-6 text-gray-300">
                {featuredMovie.description}
              </p>
            )}

            <Link
              to={`/movies/${featuredMovie.id}`}
              className="mt-6 flex w-fit items-center gap-2 rounded-xl bg-[#E50914] px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              <Play size={16} fill="currentColor" />
              View Details
            </Link>
          </div>
        </section>
      )}

      <section>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Recently Added</h2>
            <p className="mt-1 text-sm text-gray-500">
              Latest titles in your personal collection
            </p>
          </div>

          <Link
            to="/movies"
            className="flex items-center gap-2 text-sm font-medium text-[#E50914] hover:underline"
          >
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {recentMovies.length === 0 ? (
          <EmptyState
            title="Your movie library is empty"
            description="Start building your personal watchlist by adding your first movie."
            actionLabel="Add Your First Movie"
            onAction={openCreateModal}
          />
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4">
            {recentMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default Dashboard
