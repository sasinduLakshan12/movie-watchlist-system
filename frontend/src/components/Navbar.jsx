import { Search, Menu, Plus, X } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useMovies } from '../context/MovieContext'

function Navbar({ onOpenMenu }) {
  const { globalSearch, setGlobalSearch, openCreateModal } = useMovies()
  const navigate = useNavigate()
  const location = useLocation()

  const handleSearchChange = (e) => {
    const val = e.target.value
    setGlobalSearch(val)
    if (val.trim() && location.pathname !== '/movies') {
      navigate('/movies')
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (location.pathname !== '/movies') {
      navigate('/movies')
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-white/10 bg-[#101827]/90 px-5 backdrop-blur-md md:px-10">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="rounded-xl border border-white/10 bg-[#1A2638] p-2.5 text-gray-300 hover:text-white lg:hidden"
        >
          <Menu size={20} />
        </button>

        <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            size={18}
          />
          <input
            type="text"
            value={globalSearch}
            onChange={handleSearchChange}
            placeholder="Search movies by title, director, or genre..."
            className="w-full rounded-xl border border-white/5 bg-[#1A2638] py-2.5 pl-11 pr-9 text-sm text-white outline-none transition focus:border-[#E50914]"
          />
          {globalSearch && (
            <button
              type="button"
              onClick={() => setGlobalSearch('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <X size={16} />
            </button>
          )}
        </form>
      </div>

      <button
        type="button"
        onClick={openCreateModal}
        className="flex shrink-0 items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
      >
        <Plus size={18} />
        <span className="hidden sm:inline">Add Movie</span>
      </button>
    </header>
  )
}

export default Navbar
