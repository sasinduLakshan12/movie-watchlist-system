import { CheckCircle2, AlertCircle, Info } from 'lucide-react'
import { useMovies } from '../context/MovieContext'

function Toast() {
  const { toast } = useMovies()
  if (!toast) return null

  const styles = {
    success: {
      border: 'border-emerald-500/30',
      icon: CheckCircle2,
      iconClass: 'text-emerald-400',
    },
    error: {
      border: 'border-red-500/40',
      icon: AlertCircle,
      iconClass: 'text-red-400',
    },
    info: {
      border: 'border-blue-500/30',
      icon: Info,
      iconClass: 'text-blue-400',
    },
  }

  const config = styles[toast.type] || styles.success
  const Icon = config.icon

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
      <div
        className={`flex items-center gap-3 rounded-xl border ${config.border} bg-[#1A2638] px-4 py-3 text-sm text-white shadow-2xl`}
        role="status"
      >
        <Icon size={18} className={config.iconClass} />
        <span>{toast.message}</span>
      </div>
    </div>
  )
}

export default Toast
