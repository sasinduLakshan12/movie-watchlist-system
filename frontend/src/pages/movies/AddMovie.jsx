import { useNavigate } from 'react-router-dom'
import { MovieForm } from '../../components/MovieFormModal'

export default function AddMovie() {
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
          New Entry
        </p>
        <h1 className="mt-2 text-3xl font-bold">Add New Movie</h1>
        <p className="mt-1 text-sm text-gray-400">
          Manually enter movie details to add it to your personal library.
        </p>
      </div>

      <div className="rounded-2xl border border-white/5 bg-[#1A2638] p-6">
        <MovieForm
          onSuccess={(created) => navigate(`/movies/${created.id}`)}
          onCancel={() => navigate(-1)}
        />
      </div>
    </div>
  )
}
