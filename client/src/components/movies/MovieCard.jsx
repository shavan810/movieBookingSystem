// src/components/movies/MovieCard.jsx
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiStar, FiClock, FiBookmark } from 'react-icons/fi'
import { useState } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'

export default function MovieCard({ movie, index = 0 }) {
  const [wishlisted, setWishlisted] = useState(movie.isWishlisted || false)
  const { isAuthenticated } = useSelector(s => s.auth)

  const toggleWishlist = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) { toast.error('Please login to save movies'); return }
    try {
      await api.post(`/movies/${movie._id}/wishlist`)
      setWishlisted(!wishlisted)
      toast.success(wishlisted ? 'Removed from wishlist' : 'Added to wishlist')
    } catch { toast.error('Something went wrong') }
  }

  const genreColor = {
    Action: 'bg-red-500/20 text-red-400',
    Comedy: 'bg-yellow-500/20 text-yellow-400',
    Drama: 'bg-blue-500/20 text-blue-400',
    Horror: 'bg-purple-500/20 text-purple-400',
    Thriller: 'bg-orange-500/20 text-orange-400',
    Romance: 'bg-pink-500/20 text-pink-400',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="movie-card-hover"
    >
      <Link to={`/movies/${movie._id}`} className="group block">
        <div className="card relative overflow-hidden">
          {/* Poster */}
          <div className="relative aspect-[2/3] overflow-hidden bg-surface-2">
            <img
              src={movie.poster || `https://picsum.photos/seed/${movie._id}/300/450`}
              alt={movie.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              loading="lazy"
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Wishlist btn */}
            <button
              onClick={toggleWishlist}
              className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 z-10
                ${wishlisted ? 'bg-primary text-white' : 'bg-black/50 text-white/70 hover:bg-primary/80 hover:text-white'}`}
            >
              <FiBookmark className={`text-sm ${wishlisted ? 'fill-current' : ''}`} />
            </button>

            {/* Rating badge */}
            {movie.rating && (
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1 bg-black/60 px-2 py-1 rounded-full backdrop-blur-sm">
                <FiStar className="text-yellow-400 text-xs fill-current" />
                <span className="text-xs font-semibold">{movie.rating}</span>
              </div>
            )}

            {/* Book Now hover button */}
            <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
              <div className="btn-primary text-center text-sm py-2 rounded-lg">Book Tickets</div>
            </div>
          </div>

          {/* Info */}
          <div className="p-3">
            <h3 className="font-semibold text-white text-sm leading-tight line-clamp-2 mb-2">{movie.title}</h3>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {movie.genre?.slice(0, 2).map(g => (
                <span key={g} className={`badge text-xs ${genreColor[g] || 'bg-white/10 text-white/60'}`}>{g}</span>
              ))}
            </div>
            <div className="flex items-center justify-between text-xs text-muted">
              <span className="flex items-center gap-1">
                <FiClock className="text-xs" /> {movie.duration}m
              </span>
              <span>{movie.language}</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
