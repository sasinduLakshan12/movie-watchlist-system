import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { MovieProvider } from './context/MovieContext'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import AllMovies from './pages/movies/AllMovies'
import Watchlist from './pages/watchlist/Watchlist'
import Watched from './pages/watched/Watched'
import Favorites from './pages/favorites/Favorites'
import Statistics from './pages/statistics/Statistics'
import MovieDetails from './pages/movies/MovieDetails'
import AddMovie from './pages/movies/AddMovie'

function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <h1 className="text-4xl font-extrabold text-white">404</h1>
      <p className="mt-2 text-sm text-gray-400">
        The page you are looking for does not exist.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
      >
        Back to Dashboard
      </Link>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <MovieProvider>
        <MainLayout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/movies" element={<AllMovies />} />
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/watched" element={<Watched />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/statistics" element={<Statistics />} />
            <Route path="/add-movie" element={<AddMovie />} />
            <Route path="/movies/:id" element={<MovieDetails />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </MainLayout>
      </MovieProvider>
    </BrowserRouter>
  )
}

export default App
