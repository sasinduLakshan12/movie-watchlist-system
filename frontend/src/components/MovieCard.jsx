import { Star, Heart, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import MoviePoster from './MoviePoster'
import StatusBadge from './StatusBadge'
import { useMovies } from '../context/MovieContext'

function MovieCard({ movie }) {
  const { toggleFavorite } = useMovies()

  const handleFavoriteClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    toggleFavorite(movie)
  }

  return (
    <Link
      to={`/movies/${movie.id}`}
      className="group block min-w-0 rounded-2xl border border-white/5 bg-[#1A2638] p-3 transition hover:border-white/15 hover:bg-[#243044]/70"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#243044]">
        <MoviePoster
          src={movie.posterUrl}
          title={movie.title}
          genre={movie.genre}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        <div className="absolute left-3 top-3">
          <StatusBadge status={movie.status} />
        </div>

        <button
          type="button"
          onClick={handleFavoriteClick}
          aria-label={movie.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          className={`absolute right-3 top-3 rounded-full p-2 backdrop-blur-sm transition ${
            movie.isFavorite
              ? 'bg-[#E50914] text-white'
              : 'bg-black/60 text-white/80 hover:bg-black/80 hover:text-[#E50914]'
          }`}
        >
          <Heart size={16} fill={movie.isFavorite ? 'currentColor' : 'none'} />
        </button>

        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 pt-8">
          {typeof movie.rating === 'number' ? (
            <span className="flex items-center gap-1 text-xs font-semibold text-[#FACC15]">
              <Star size={13} fill="currentColor" />
              {movie.rating}/10
            </span>
          ) : (
            <span className="text-[11px] text-gray-400">Not rated</span>
          )}

          {movie.duration ? (
            <span className="flex items-center gap-1 text-[11px] text-gray-300">
              <Clock size={12} />
              {movie.duration}m
            </span>
          ) : null}
        </div>
      </div>

      <h3 className="mt-3 truncate text-sm font-semibold text-white group-hover:text-[#E50914] transition">
        {movie.title}
      </h3>

      <p className="mt-1 truncate text-xs text-gray-400">
        {movie.genre} • {movie.releaseYear}
      </p>
    </Link>
  )
}

export default MovieCard
