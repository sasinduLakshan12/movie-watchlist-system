import { useState } from 'react'
import { Film } from 'lucide-react'

function MoviePoster({ src, title, genre, className = '' }) {
  const [hasError, setHasError] = useState(false)

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#243044] via-[#1A2638] to-[#0B1220] p-4 text-center ${className}`}
      >
        <div className="mb-3 rounded-full bg-white/5 p-3 text-[#E50914]">
          <Film size={28} />
        </div>
        <p className="line-clamp-2 text-sm font-semibold text-white/90">
          {title || 'Untitled Movie'}
        </p>
        {genre && (
          <p className="mt-1 text-xs text-gray-400">{genre}</p>
        )}
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={title}
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  )
}

export default MoviePoster
