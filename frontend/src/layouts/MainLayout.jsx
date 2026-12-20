import { useState } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Navbar from '../components/Navbar'
import MovieFormModal from '../components/MovieFormModal'
import Toast from '../components/Toast'
import { useMovies } from '../context/MovieContext'

function MainLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { error, refreshAll } = useMovies()

  return (
    <div className="min-h-screen bg-[#101827] text-[#F9FAFB]">
      <Sidebar
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <main className="lg:ml-64">
        <Navbar onOpenMenu={() => setMobileMenuOpen(true)} />

        <div className="p-5 md:p-10">
          {error && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
              <div className="flex items-center gap-3">
                <AlertCircle size={20} className="shrink-0 text-[#E50914]" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={refreshAll}
                className="flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
              >
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          )}

          {children}
        </div>
      </main>

      <MovieFormModal />
      <Toast />
    </div>
  )
}

export default MainLayout
