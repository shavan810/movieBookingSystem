// src/pages/user/MoviesPage.jsx
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { fetchMovies, setFilters } from '../../store/slices/moviesSlice'
import MovieCard from '../../components/movies/MovieCard'
import { MovieCardSkeleton } from '../../components/common/Skeleton'
import { FiFilter, FiSearch, FiX, FiSliders } from 'react-icons/fi'

const GENRES = ['All', 'Action', 'Comedy', 'Drama', 'Horror', 'Thriller', 'Romance', 'Sci-Fi', 'Animation', 'Documentary']
const LANGUAGES = ['All', 'Hindi', 'English', 'Tamil', 'Telugu', 'Malayalam', 'Kannada', 'Marathi']
const RATINGS = ['All', '9+', '8+', '7+', '6+']

export default function MoviesPage() {
  const dispatch = useDispatch()
  const { list: movies, loading, filters } = useSelector(s => s.movies)
  const [searchParams, setSearchParams] = useSearchParams()
  const [localSearch, setLocalSearch] = useState(searchParams.get('search') || '')
  const [showFilters, setShowFilters] = useState(false)

  const [localFilters, setLocalFilters] = useState({
    genre: searchParams.get('genre') || '',
    language: '',
    rating: '',
    sort: 'popular',
  })

  useEffect(() => {
    const params = {
      search: localSearch,
      genre: localFilters.genre,
      language: localFilters.language,
      rating: localFilters.rating,
      sort: localFilters.sort,
      status: 'approved',
    }
    dispatch(fetchMovies(params))
  }, [localSearch, localFilters, dispatch])

  const handleFilterChange = (key, value) => {
    setLocalFilters(p => ({ ...p, [key]: value === 'All' ? '' : value }))
  }

  const clearFilters = () => {
    setLocalFilters({ genre: '', language: '', rating: '', sort: 'popular' })
    setLocalSearch('')
  }

  const hasFilters = localSearch || localFilters.genre || localFilters.language || localFilters.rating

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="py-8">
          <h1 className="section-title mb-2">All Movies</h1>
          <p className="text-muted text-sm">{movies.length} movies found</p>
        </div>

        {/* Search + Filter Bar */}
        <div className="glass rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              placeholder="Search movies, actors..."
              className="input pl-9 py-2.5 text-sm"
            />
          </div>
          <select
            value={localFilters.sort}
            onChange={e => handleFilterChange('sort', e.target.value)}
            className="input py-2.5 text-sm w-full sm:w-40"
          >
            <option value="popular">Most Popular</option>
            <option value="newest">Newest First</option>
            <option value="rating">Top Rated</option>
            <option value="az">A-Z</option>
          </select>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 text-sm py-2.5 ${showFilters ? 'border-primary text-primary' : ''}`}
          >
            <FiSliders /> Filters
            {hasFilters && <span className="w-2 h-2 bg-primary rounded-full" />}
          </button>
          {hasFilters && (
            <button onClick={clearFilters} className="btn-ghost flex items-center gap-1 text-sm text-red-400">
              <FiX /> Clear
            </button>
          )}
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass rounded-xl p-5 mb-6 space-y-5"
          >
            {/* Genre */}
            <div>
              <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Genre</p>
              <div className="flex flex-wrap gap-2">
                {GENRES.map(g => (
                  <button key={g} onClick={() => handleFilterChange('genre', g)}
                    className={`badge text-xs font-medium transition-all cursor-pointer ${
                      (localFilters.genre === g || (!localFilters.genre && g === 'All'))
                        ? 'bg-primary text-white' : 'bg-surface-2 text-white/60 hover:text-white'
                    }`}>
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Language */}
            <div>
              <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Language</p>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map(l => (
                  <button key={l} onClick={() => handleFilterChange('language', l)}
                    className={`badge text-xs font-medium transition-all cursor-pointer ${
                      (localFilters.language === l || (!localFilters.language && l === 'All'))
                        ? 'bg-primary text-white' : 'bg-surface-2 text-white/60 hover:text-white'
                    }`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating */}
            <div>
              <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-3">Min Rating</p>
              <div className="flex flex-wrap gap-2">
                {RATINGS.map(r => (
                  <button key={r} onClick={() => handleFilterChange('rating', r)}
                    className={`badge text-xs font-medium transition-all cursor-pointer ${
                      (localFilters.rating === r || (!localFilters.rating && r === 'All'))
                        ? 'bg-primary text-white' : 'bg-surface-2 text-white/60 hover:text-white'
                    }`}>
                    ⭐ {r}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Movie Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => <MovieCardSkeleton key={i} />)}
          </div>
        ) : movies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {movies.map((movie, i) => <MovieCard key={movie._id} movie={movie} index={i} />)}
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="text-6xl mb-4">🎬</div>
            <h3 className="text-xl font-bold mb-2">No movies found</h3>
            <p className="text-muted text-sm mb-6">Try adjusting your filters or search query</p>
            <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
          </div>
        )}
      </div>
    </div>
  )
}
