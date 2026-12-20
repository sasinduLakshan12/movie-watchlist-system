const STATUS_STYLES = {
  PLANNED: {
    label: 'Planned',
    classes: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  },
  WATCHING: {
    label: 'Watching',
    classes: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  WATCHED: {
    label: 'Watched',
    classes: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
}

function StatusBadge({ status, size = 'sm' }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.PLANNED
  const sizeClass =
    size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]'

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold tracking-wide ${style.classes} ${sizeClass}`}
    >
      {style.label}
    </span>
  )
}

export default StatusBadge
