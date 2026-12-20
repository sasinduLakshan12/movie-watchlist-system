import {
  LayoutDashboard,
  Film,
  Bookmark,
  Eye,
  Heart,
  ChartNoAxesColumn,
  Clapperboard,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const menuItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
  { label: 'All Movies', icon: Film, path: '/movies' },
  { label: 'Watchlist', icon: Bookmark, path: '/watchlist' },
  { label: 'Watched', icon: Eye, path: '/watched' },
  { label: 'Favorites', icon: Heart, path: '/favorites' },
  { label: 'Statistics', icon: ChartNoAxesColumn, path: '/statistics' },
]

function SidebarContent({ onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#E50914] p-2 text-white">
            <Clapperboard size={24} />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-white">
            MOVIE<span className="text-[#E50914]">WATCH</span>
          </h1>
        </div>

        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-gray-500">
        Menu
      </p>

      <nav className="flex-1 space-y-1.5">
        {menuItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.label}
              to={item.path}
              end={item.path === '/'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex w-full items-center gap-3 rounded-xl px-4 py-3 transition ${
                  isActive
                    ? 'bg-[#E50914] text-white shadow-lg shadow-red-900/30'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={19} />
              <span className="text-sm font-medium">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="mt-4 border-t border-white/10 pt-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
          Your Personal Library
        </p>
        <p className="mt-1.5 text-sm font-semibold text-white">
          Movie Watchlist v1.0
        </p>
      </div>
    </div>
  )
}

function Sidebar({ isOpen = false, onClose }) {
  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-white/10 bg-[#0B1220] p-6 lg:flex lg:flex-col">
        <SidebarContent />
      </aside>

      {/* Mobile slide-over drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
          />
          <aside className="relative z-50 flex h-full w-64 flex-col border-r border-white/10 bg-[#0B1220] p-6">
            <SidebarContent onNavigate={onClose} />
          </aside>
        </div>
      )}
    </>
  )
}

export default Sidebar
