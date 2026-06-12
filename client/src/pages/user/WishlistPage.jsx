// src/pages/user/WishlistPage.jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../services/api'
import MovieCard from '../../components/movies/MovieCard'
import { MovieCardSkeleton } from '../../components/common/Skeleton'
import { FiBookmark } from 'react-icons/fi'

export default function WishlistPage() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/movies/wishlist')
        setMovies(data)
      } catch {}
      setLoading(false)
    }
    load()
  }, [])

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-1 h-7 bg-primary rounded-full" />
          <h1 className="section-title">My Wishlist</h1>
          <FiBookmark className="text-primary text-xl" />
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <MovieCardSkeleton key={i} />)}
          </div>
        ) : movies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {movies.map((movie, i) => (
              <MovieCard key={movie._id} movie={{ ...movie, isWishlisted: true }} index={i} />
            ))}
          </div>
        ) : (
          <div className="card p-16 text-center">
            <div className="text-6xl mb-4">🔖</div>
            <h3 className="text-xl font-bold mb-2">Your wishlist is empty</h3>
            <p className="text-muted text-sm mb-6">Save movies you want to watch later</p>
            <Link to="/movies" className="btn-primary">Browse Movies</Link>
          </div>
        )}
      </div>
    </div>
  )
}
