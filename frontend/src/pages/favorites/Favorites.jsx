import { Heart } from 'lucide-react'
import MovieCard from '../../components/MovieCard'
import EmptyState from '../../components/EmptyState'
import { useMovies } from '../../context/MovieContext'
import { useNavigate } from 'react-router-dom'

export default function Favorites() {
  const { movies } = useMovies()
  const navigate = useNavigate()

  const favoriteMovies = movies.filter((m) => Boolean(m.isFavorite))

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
          Top Picks
        </p>
        <h1 className="mt-2 text-3xl font-bold">My Favorites</h1>
        <p className="mt-1 text-sm text-gray-400">
          {favoriteMovies.length}{' '}
          {favoriteMovies.length === 1 ? 'movie' : 'movies'} marked as favorite.
        </p>
      </div>

      {favoriteMovies.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favorite movies yet"
          description="Click the heart icon on any movie card or details page to add it to your favorites."
          actionLabel="Browse All Movies"
          onAction={() => navigate('/movies')}
        />
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4">
          {favoriteMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  )
}
