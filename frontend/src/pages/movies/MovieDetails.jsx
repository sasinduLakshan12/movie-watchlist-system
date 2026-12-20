import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  Clock,
  Edit3,
  Heart,
  Star,
  Trash2,
  User,
  Save,
} from 'lucide-react'
import MoviePoster from '../../components/MoviePoster'
import StatusBadge from '../../components/StatusBadge'
import ConfirmDialog from '../../components/ConfirmDialog'
import EmptyState from '../../components/EmptyState'
import { useMovies } from '../../context/MovieContext'
import { movieApi, extractErrorMessage } from '../../services/api'

export default function MovieDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    movies,
    updateMovie,
    deleteMovie,
    toggleFavorite,
    openEditModal,
    showToast,
  } = useMovies()

  const cachedMovie = movies.find((m) => String(m.id) === String(id)) || null
  const [movie, setMovie] = useState(cachedMovie)
  const [loading, setLoading] = useState(!cachedMovie)
  const [notFound, setNotFound] = useState(false)

  const [ratingInput, setRatingInput] = useState(cachedMovie?.rating ?? '')
  const [reviewInput, setReviewInput] = useState(cachedMovie?.review ?? '')
  const [savingReview, setSavingReview] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true
    if (cachedMovie) {
      setMovie(cachedMovie)
      setRatingInput(cachedMovie.rating ?? '')
      setReviewInput(cachedMovie.review ?? '')
      setLoading(false)
      return
    }

    setLoading(true)
    movieApi
      .getById(id)
      .then((data) => {
        if (!active) return
        setMovie(data)
        setRatingInput(data.rating ?? '')
        setReviewInput(data.review ?? '')
        setNotFound(false)
      })
      .catch(() => {
        if (!active) return
        setNotFound(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id, cachedMovie])

  const handleStatusChange = async (newStatus) => {
    if (!movie || movie.status === newStatus) return
    try {
      const updated = await updateMovie(movie.id, { status: newStatus })
      setMovie(updated)
    } catch (err) {
      showToast(extractErrorMessage(err), 'error')
    }
  }

  const handleSaveReview = async (e) => {
    e.preventDefault()
    if (!movie) return
    setSavingReview(true)
    try {
      const updated = await updateMovie(movie.id, {
        rating: ratingInput === '' ? null : Number(ratingInput),
        review: reviewInput.trim(),
      })
      setMovie(updated)
    } catch (err) {
      showToast(extractErrorMessage(err), 'error')
    } finally {
      setSavingReview(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!movie) return
    setDeleting(true)
    try {
      await deleteMovie(movie.id)
      navigate('/movies')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-36 animate-pulse rounded-lg bg-[#1A2638]" />
        <div className="h-96 animate-pulse rounded-2xl bg-[#1A2638]" />
      </div>
    )
  }

  if (notFound || !movie) {
    return (
      <EmptyState
        title="Movie not found"
        description="The movie record you are looking for does not exist or may have been deleted."
        actionLabel="Back to All Movies"
        onAction={() => navigate('/movies')}
      />
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/movies"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 transition hover:text-white"
        >
          <ArrowLeft size={17} /> Back to All Movies
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleFavorite(movie).then(setMovie)}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
              movie.isFavorite
                ? 'border-[#E50914] bg-[#E50914]/15 text-[#E50914]'
                : 'border-white/10 bg-[#1A2638] text-gray-300 hover:text-white'
            }`}
          >
            <Heart size={16} fill={movie.isFavorite ? 'currentColor' : 'none'} />
            {movie.isFavorite ? 'Favorited' : 'Favorite'}
          </button>

          <button
            type="button"
            onClick={() => openEditModal(movie)}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A2638] px-4 py-2 text-sm font-semibold text-gray-200 transition hover:bg-white/10"
          >
            <Edit3 size={16} /> Edit
          </button>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/20"
          >
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-white/5 bg-[#1A2638] p-6 lg:grid-cols-[260px_1fr]">
        <div className="aspect-[2/3] w-full max-w-[260px] overflow-hidden rounded-2xl bg-[#243044] shadow-xl">
          <MoviePoster
            src={movie.posterUrl}
            title={movie.title}
            genre={movie.genre}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={movie.status} size="md" />
              <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-gray-300">
                {movie.genre}
              </span>
              <span className="text-xs text-gray-400">{movie.releaseYear}</span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold text-white md:text-4xl">
              {movie.title}
            </h1>

            <div className="mt-4 flex flex-wrap gap-5 text-sm text-gray-300">
              {movie.director && (
                <span className="flex items-center gap-2">
                  <User size={16} className="text-gray-400" />
                  {movie.director}
                </span>
              )}
              {movie.duration && (
                <span className="flex items-center gap-2">
                  <Clock size={16} className="text-gray-400" />
                  {movie.duration} min
                </span>
              )}
              {typeof movie.rating === 'number' && (
                <span className="flex items-center gap-1.5 font-semibold text-[#FACC15]">
                  <Star size={16} fill="currentColor" />
                  {movie.rating}/10
                </span>
              )}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-gray-300">
              {movie.description || 'No description provided for this movie.'}
            </p>
          </div>

          <div className="space-y-4 border-t border-white/10 pt-5">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                Watch Status
              </p>
              <div className="flex flex-wrap gap-2">
                {['PLANNED', 'WATCHING', 'WATCHED'].map((statusOption) => (
                  <button
                    key={statusOption}
                    type="button"
                    onClick={() => handleStatusChange(statusOption)}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      movie.status === statusOption
                        ? 'bg-[#E50914] text-white'
                        : 'border border-white/10 bg-[#101827] text-gray-300 hover:text-white'
                    }`}
                  >
                    {statusOption}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-xs text-gray-400">
              <span className="flex items-center gap-1.5">
                <Calendar size={14} /> Added: {movie.addedDate || '—'}
              </span>
              {movie.watchedDate && (
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <Calendar size={14} /> Watched: {movie.watchedDate}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSaveReview}
        className="space-y-5 rounded-2xl border border-white/5 bg-[#1A2638] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">
              Personal Rating &amp; Review
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Rate from 1 to 10 and record your personal thoughts.
            </p>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            Rating (1–10)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
              const selected = Number(ratingInput) === num
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRatingInput(selected ? '' : num)}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold transition ${
                    selected
                      ? 'bg-[#FACC15] text-[#101827]'
                      : 'border border-white/10 bg-[#101827] text-gray-300 hover:border-[#FACC15]/60'
                  }`}
                >
                  {num}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            Your Review
          </label>
          <textarea
            rows={4}
            value={reviewInput}
            onChange={(e) => setReviewInput(e.target.value)}
            placeholder="Write your personal review here..."
            className="w-full rounded-xl border border-white/10 bg-[#101827] p-4 text-sm text-white outline-none transition focus:border-[#E50914]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingReview}
            className="flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
          >
            <Save size={16} />
            {savingReview ? 'Saving...' : 'Save Rating & Review'}
          </button>
        </div>
      </form>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete Movie"
        message={`Are you sure you want to delete "${movie.title}"? This will permanently remove it from your JSON library.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
