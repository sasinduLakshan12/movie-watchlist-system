import { useEffect, useState } from 'react'
import { X, Star, Heart, Film, Upload } from 'lucide-react'
import { useMovies } from '../context/MovieContext'
import { extractErrorMessage } from '../services/api'

function resizeImageToDataUrl(file, maxWidth = 450) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = () => reject(new Error('Could not read the selected image.'))
      img.src = reader.result
    }
    reader.onerror = () => reject(new Error('Failed to load image file.'))
    reader.readAsDataURL(file)
  })
}

const GENRE_SUGGESTIONS = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Documentary',
  'Drama',
  'Fantasy',
  'Horror',
  'Romance',
  'Sci-Fi',
  'Thriller',
]

function buildInitialForm(movie) {
  if (!movie) {
    return {
      title: '',
      releaseYear: new Date().getFullYear(),
      genre: 'Sci-Fi',
      duration: '',
      director: '',
      posterUrl: '',
      description: '',
      status: 'PLANNED',
      rating: '',
      review: '',
      isFavorite: false,
      watchedDate: '',
    }
  }
  return {
    title: movie.title || '',
    releaseYear: movie.releaseYear ?? new Date().getFullYear(),
    genre: movie.genre || 'Sci-Fi',
    duration: movie.duration ?? '',
    director: movie.director || '',
    posterUrl: movie.posterUrl || '',
    description: movie.description || '',
    status: movie.status || 'PLANNED',
    rating: movie.rating ?? '',
    review: movie.review || '',
    isFavorite: Boolean(movie.isFavorite),
    watchedDate: movie.watchedDate || '',
  }
}

export function MovieForm({ initialMovie = null, onSuccess, onCancel }) {
  const { createMovie, updateMovie } = useMovies()
  const isEdit = Boolean(initialMovie)

  const [form, setForm] = useState(() => buildInitialForm(initialMovie))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setForm(buildInitialForm(initialMovie))
    setError('')
  }, [initialMovie])

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.title.trim()) {
      setError('Movie title is required.')
      return
    }
    if (!form.genre.trim()) {
      setError('Genre is required.')
      return
    }

    const payload = {
      title: form.title.trim(),
      releaseYear: form.releaseYear ? Number(form.releaseYear) : undefined,
      genre: form.genre.trim(),
      duration: form.duration === '' ? null : Number(form.duration),
      director: form.director.trim(),
      posterUrl: form.posterUrl.trim(),
      description: form.description.trim(),
      status: form.status,
      rating: form.rating === '' ? null : Number(form.rating),
      review: form.review.trim(),
      isFavorite: Boolean(form.isFavorite),
      watchedDate:
        form.status === 'WATCHED'
          ? form.watchedDate || new Date().toISOString().slice(0, 10)
          : null,
    }

    setSubmitting(true)
    setError('')
    try {
      const saved = isEdit
        ? await updateMovie(initialMovie.id, payload)
        : await createMovie(payload)
      onSuccess?.(saved)
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save movie.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            Movie Title *
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="e.g. Interstellar"
            className="w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-2.5 text-sm text-white outline-none transition focus:border-[#E50914]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            Genre *
          </label>
          <select
            required
            value={
              GENRE_SUGGESTIONS.includes(form.genre) ? form.genre : '__OTHER__'
            }
            onChange={(e) => {
              const val = e.target.value
              handleChange('genre', val === '__OTHER__' ? '' : val)
            }}
            className="w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-2.5 text-sm text-white outline-none transition focus:border-[#E50914]"
          >
            {GENRE_SUGGESTIONS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
            <option value="__OTHER__">Other (Custom)...</option>
          </select>
          {!GENRE_SUGGESTIONS.includes(form.genre) && (
            <input
              type="text"
              required
              value={form.genre}
              onChange={(e) => handleChange('genre', e.target.value)}
              placeholder="Enter custom genre (e.g. Rom-Com)"
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-2 text-sm text-white outline-none transition focus:border-[#E50914]"
            />
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            Release Year
          </label>
          <input
            type="number"
            min={1888}
            max={new Date().getFullYear() + 5}
            value={form.releaseYear}
            onChange={(e) => handleChange('releaseYear', e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-2.5 text-sm text-white outline-none transition focus:border-[#E50914]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            Duration (minutes)
          </label>
          <input
            type="number"
            min={1}
            max={1500}
            value={form.duration}
            onChange={(e) => handleChange('duration', e.target.value)}
            placeholder="e.g. 148"
            className="w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-2.5 text-sm text-white outline-none transition focus:border-[#E50914]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            Director
          </label>
          <input
            type="text"
            value={form.director}
            onChange={(e) => handleChange('director', e.target.value)}
            placeholder="e.g. Christopher Nolan"
            className="w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-2.5 text-sm text-white outline-none transition focus:border-[#E50914]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            Watch Status
          </label>
          <select
            value={form.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-2.5 text-sm text-white outline-none transition focus:border-[#E50914]"
          >
            <option value="PLANNED">Planned</option>
            <option value="WATCHING">Watching</option>
            <option value="WATCHED">Watched</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            Personal Rating (1–10)
          </label>
          <div className="relative">
            <Star
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#FACC15]"
            />
            <input
              type="number"
              min={1}
              max={10}
              step={0.5}
              value={form.rating}
              onChange={(e) => handleChange('rating', e.target.value)}
              placeholder="Optional (1–10)"
              className="w-full rounded-xl border border-white/10 bg-[#101827] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition focus:border-[#E50914]"
            />
          </div>
        </div>

        {form.status === 'WATCHED' && (
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
              Watched Date
            </label>
            <input
              type="date"
              value={form.watchedDate}
              onChange={(e) => handleChange('watchedDate', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-2.5 text-sm text-white outline-none transition focus:border-[#E50914]"
            />
          </div>
        )}

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            Poster URL or Upload Image (optional)
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={form.posterUrl}
              onChange={(e) => handleChange('posterUrl', e.target.value)}
              placeholder="Paste image URL (https://...) or upload from PC"
              className="w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-2.5 text-sm text-white outline-none transition focus:border-[#E50914]"
            />
            <label className="flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#243044] px-4 py-2.5 text-xs font-semibold text-gray-200 transition hover:bg-white/10">
              <Upload size={15} />
              Upload Image
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  try {
                    const dataUrl = await resizeImageToDataUrl(file)
                    handleChange('posterUrl', dataUrl)
                  } catch (err) {
                    setError(err.message)
                  }
                }}
              />
            </label>
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            Synopsis / Description
          </label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Brief summary of the movie..."
            className="w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-2.5 text-sm text-white outline-none transition focus:border-[#E50914]"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-400">
            Personal Review
          </label>
          <textarea
            rows={3}
            value={form.review}
            onChange={(e) => handleChange('review', e.target.value)}
            placeholder="Write your thoughts, favorite scenes, or review..."
            className="w-full rounded-xl border border-white/10 bg-[#101827] px-4 py-2.5 text-sm text-white outline-none transition focus:border-[#E50914]"
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#101827]/70 px-4 py-3">
        <input
          type="checkbox"
          checked={form.isFavorite}
          onChange={(e) => handleChange('isFavorite', e.target.checked)}
          className="h-4 w-4 accent-[#E50914]"
        />
        <Heart
          size={17}
          className={form.isFavorite ? 'text-[#E50914]' : 'text-gray-400'}
          fill={form.isFavorite ? 'currentColor' : 'none'}
        />
        <span className="text-sm font-medium text-gray-200">
          Mark as Favorite movie
        </span>
      </label>

      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-xl border border-white/10 bg-[#243044] px-5 py-2.5 text-sm font-medium text-gray-200 transition hover:bg-white/10 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          <Film size={16} />
          {submitting
            ? 'Saving...'
            : isEdit
              ? 'Save Changes'
              : 'Add Movie'}
        </button>
      </div>
    </form>
  )
}

function MovieFormModal() {
  const { modalState, closeModal } = useMovies()

  if (!modalState.isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#1A2638] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <h2 id="movie-modal-title" className="text-xl font-bold text-white">
              {modalState.mode === 'edit' ? 'Edit Movie' : 'Add New Movie'}
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              {modalState.mode === 'edit'
                ? 'Update details, watch status, rating, or personal review.'
                : 'Add a movie manually to your personal collection.'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-white/10 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <MovieForm
          initialMovie={modalState.movie}
          onSuccess={closeModal}
          onCancel={closeModal}
        />
      </div>
    </div>
  )
}

export default MovieFormModal
