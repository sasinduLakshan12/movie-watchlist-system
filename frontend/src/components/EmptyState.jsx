import { Film } from 'lucide-react'

function EmptyState({
  icon: Icon = Film,
  title = 'No movies found',
  description = 'Try adjusting your search or add a new movie to your collection.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#1A2638]/50 px-6 py-16 text-center">
      <div className="mb-4 rounded-2xl bg-[#243044] p-4 text-[#E50914]">
        <Icon size={28} />
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-gray-400">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export default EmptyState
