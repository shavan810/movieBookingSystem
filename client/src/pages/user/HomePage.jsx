// src/pages/user/HomePage.jsx
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { fetchMovies, fetchTrending } from '../../store/slices/moviesSlice'
import MovieCard from '../../components/movies/MovieCard'
import { MovieCardSkeleton } from '../../components/common/Skeleton'
import { FiSearch, FiChevronRight, FiPlay, FiStar, FiTrendingUp, FiClock } from 'react-icons/fi'

const GENRES = ['Action', 'Comedy', 'Drama', 'Horror', 'Thriller', 'Romance', 'Sci-Fi', 'Animation']

// Mock hero slides
const HERO_MOVIES = [
  {
    title: "Kalki 2898 AD",
    subtitle: "The Epic Awaits",
    desc: "A mythological sci-fi spectacle unlike anything ever seen in Indian cinema.",
    rating: "8.4",
    year: "2024",
    genre: "Sci-Fi / Action",
    bg: "from-red-900/60 via-bg/80 to-bg",
    img: "https://picsum.photos/seed/kalki/1200/600"
  },
  {
    title: "Stree 2",
    subtitle: "She's Back",
    desc: "The terror returns, but this time, so does the chaos — in a whole new form.",
    rating: "8.1",
    year: "2024",
    genre: "Horror / Comedy",
    bg: "from-purple-900/60 via-bg/80 to-bg",
    img: "https://picsum.photos/seed/stree2/1200/600"
  },
]

export default function HomePage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { list: movies, trending, loading } = useSelector(s => s.movies)
  const [heroIdx, setHeroIdx] = useState(0)
  const [search, setSearch] = useState('')

  useEffect(() => {
    dispatch(fetchMovies({ status: 'approved', limit: 12 }))
    dispatch(fetchTrending())

    const interval = setInterval(() => setHeroIdx(i => (i + 1) % HERO_MOVIES.length), 5000)
    return () => clearInterval(interval)
  }, [dispatch])

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/movies?search=${encodeURIComponent(search.trim())}`)
  }

  const hero = HERO_MOVIES[heroIdx]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        <motion.div
          key={heroIdx}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          <img src={hero.img} alt={hero.title} className="w-full h-full object-cover" />
          <div className={`absolute inset-0 bg-gradient-to-r ${hero.bg}`} />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-transparent" />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="max-w-2xl">
            <motion.div
              key={`${heroIdx}-badge`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex items-center gap-3 mb-4"
            >
              <span className="badge bg-primary/20 text-primary border border-primary/30">
                <FiTrendingUp className="text-xs" /> Trending Now
              </span>
              <span className="badge bg-white/10 text-white/70">{hero.genre}</span>
            </motion.div>

            <motion.h1
              key={`${heroIdx}-title`}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="font-display text-6xl md:text-8xl tracking-wider text-white leading-none mb-2"
            >
              {hero.title}
            </motion.h1>

            <motion.p
              key={`${heroIdx}-sub`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-xl text-primary font-medium mb-3"
            >
              {hero.subtitle}
            </motion.p>

            <motion.p
              key={`${heroIdx}-desc`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="text-white/70 text-base mb-6 leading-relaxed max-w-lg"
            >
              {hero.desc}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-3 mb-8"
            >
              <div className="flex items-center gap-1.5 bg-black/30 px-3 py-1.5 rounded-full">
                <FiStar className="text-yellow-400 fill-current text-sm" />
                <span className="font-bold text-sm">{hero.rating}</span>
              </div>
              <div className="w-1 h-1 bg-white/30 rounded-full" />
              <span className="text-white/60 text-sm">{hero.year}</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap gap-3"
            >
              <Link to="/movies" className="btn-primary flex items-center gap-2 text-base py-3 px-6">
                <FiPlay className="fill-current" /> Book Tickets
              </Link>
              <button className="btn-secondary flex items-center gap-2 text-base py-3 px-6">
                Watch Trailer
              </button>
            </motion.div>
          </div>

          {/* Hero dots */}
          <div className="flex gap-2 mt-10">
            {HERO_MOVIES.map((_, i) => (
              <button key={i} onClick={() => setHeroIdx(i)}
                className={`h-1 rounded-full transition-all duration-300 ${i === heroIdx ? 'w-8 bg-primary' : 'w-3 bg-white/30'}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="relative z-20 -mt-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            onSubmit={handleSearch}
            className="glass rounded-2xl p-2 flex gap-2 shadow-2xl"
          >
            <div className="flex-1 relative">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted text-lg" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search movies, actors, directors..."
                className="w-full bg-transparent text-white placeholder-muted pl-12 pr-4 py-3.5 focus:outline-none text-sm"
              />
            </div>
            <button type="submit" className="btn-primary rounded-xl px-6">
              Search
            </button>
          </motion.form>
        </div>
      </section>

      {/* Genre Pills */}
      <section className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap gap-3 justify-center">
            {GENRES.map((genre, i) => (
              <motion.div
                key={genre}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/movies?genre=${genre}`}
                  className="px-5 py-2.5 bg-surface hover:bg-surface-2 border border-white/10 hover:border-primary/50 text-sm font-medium rounded-full transition-all duration-200 hover:text-primary"
                >
                  {genre}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Movies */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-1 h-7 bg-primary rounded-full" />
              <h2 className="section-title">Trending Now</h2>
              <FiTrendingUp className="text-primary text-xl" />
            </div>
            <Link to="/movies" className="flex items-center gap-1 text-sm text-primary hover:underline">
              View All <FiChevronRight />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <MovieCardSkeleton key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {(trending.length ? trending : movies).slice(0, 6).map((movie, i) => (
                <MovieCard key={movie._id} movie={movie} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Now Showing */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-1 h-7 bg-primary rounded-full" />
              <h2 className="section-title">Now Showing</h2>
            </div>
            <Link to="/movies" className="flex items-center gap-1 text-sm text-primary hover:underline">
              View All <FiChevronRight />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <MovieCardSkeleton key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {movies.slice(0, 6).map((movie, i) => (
                <MovieCard key={movie._id} movie={movie} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Upcoming */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-1 h-7 bg-primary rounded-full" />
              <h2 className="section-title">Upcoming</h2>
              <FiClock className="text-primary text-xl" />
            </div>
            <Link to="/movies?tab=upcoming" className="flex items-center gap-1 text-sm text-primary hover:underline">
              View All <FiChevronRight />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {movies.slice(6, 12).map((movie, i) => (
              <MovieCard key={movie._id} movie={movie} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary/20 via-surface to-surface-2 border border-primary/20 p-8 md:p-12"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h2 className="text-3xl font-bold mb-2">Love Cinema?</h2>
                <p className="text-white/60 text-lg">Become a Movie Contributor and share your passion with the world.</p>
              </div>
              <Link to="/contributor/dashboard" className="btn-primary flex-shrink-0 text-base py-3.5 px-8">
                Become a Contributor
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
