// src/pages/contributor/ContributorDashboard.jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../services/api'
import { useSelector } from 'react-redux'
import { openAuthModal } from '../../store/slices/uiSlice'
import { useDispatch } from 'react-redux'
import { FiFilm, FiCheck, FiClock, FiX, FiEye, FiStar, FiPlus, FiTrendingUp } from 'react-icons/fi'

const DEMO_MOVIES = [
  { _id: 'c1', title: 'The Kashmir Files', poster: 'https://picsum.photos/seed/kashmir/200/300', status: 'approved', views: 4520, rating: 8.3, genre: ['Drama'], createdAt: '2024-09-15T00:00:00Z' },
  { _id: 'c2', title: 'Vikram Vedha', poster: 'https://picsum.photos/seed/vikram/200/300', status: 'pending', views: 0, rating: null, genre: ['Action', 'Thriller'], createdAt: '2024-10-20T00:00:00Z' },
  { _id: 'c3', title: 'Drishyam 2', poster: 'https://picsum.photos/seed/drishyam/200/300', status: 'rejected', views: 0, rating: null, genre: ['Thriller'], createdAt: '2024-11-01T00:00:00Z' },
]

export default function ContributorDashboard() {
  const { user, isAuthenticated } = useSelector(s => s.auth)
  const dispatch = useDispatch()
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) { dispatch(openAuthModal('login')); return }
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await api.get('/contributor/movies')
        setMovies(data)
      } catch {}
      setLoading(false)
    }
    load()
  }, [isAuthenticated])

  const display = movies.length ? movies : DEMO_MOVIES
  const stats = {
    total: display.length,
    approved: display.filter(m => m.status === 'approved').length,
    pending: display.filter(m => m.status === 'pending').length,
    rejected: display.filter(m => m.status === 'rejected').length,
    totalViews: display.reduce((s, m) => s + (m.views || 0), 0),
  }

  const statCards = [
    { label: 'Total Uploaded', value: stats.total, icon: <FiFilm />, color: 'bg-blue-500/20 text-blue-400' },
    { label: 'Approved', value: stats.approved, icon: <FiCheck />, color: 'bg-green-500/20 text-green-400' },
    { label: 'Pending', value: stats.pending, icon: <FiClock />, color: 'bg-yellow-500/20 text-yellow-400' },
    { label: 'Rejected', value: stats.rejected, icon: <FiX />, color: 'bg-red-500/20 text-red-400' },
    { label: 'Total Views', value: stats.totalViews.toLocaleString('en-IN'), icon: <FiEye />, color: 'bg-purple-500/20 text-purple-400' },
  ]

  const statusConfig = {
    approved: { label: 'Approved', cls: 'bg-green-500/20 text-green-400 border-green-500/30', icon: '✓' },
    pending: { label: 'Pending Review', cls: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30', icon: '⏳' },
    rejected: { label: 'Rejected', cls: 'bg-red-500/20 text-red-400 border-red-500/30', icon: '✕' },
  }

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold mb-1">Contributor Dashboard</h1>
            <p className="text-muted text-sm">Manage your movie submissions</p>
          </div>
          <Link to="/contributor/submit" className="btn-primary flex items-center gap-2">
            <FiPlus /> Submit New Movie
          </Link>
        </div>

        {/* Profile Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="card p-5 mb-6 flex items-center gap-4 bg-gradient-to-r from-primary/10 to-transparent">
          <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-2xl font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h2 className="font-bold text-lg">{user?.name}</h2>
            <p className="text-muted text-sm">{user?.email}</p>
            <span className="badge bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs mt-1">
              🎬 Movie Contributor
            </span>
          </div>
          <div className="ml-auto hidden sm:block text-right">
            <div className="flex items-center gap-1 text-yellow-400">
              <FiTrendingUp />
              <span className="font-bold">#{Math.floor(Math.random() * 20) + 1}</span>
            </div>
            <p className="text-xs text-muted">Leaderboard Rank</p>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {statCards.map((card, i) => (
            <motion.div key={card.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }} className="card p-4 text-center">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2 ${card.color}`}>
                {card.icon}
              </div>
              <p className="text-xl font-bold">{card.value}</p>
              <p className="text-xs text-muted mt-0.5">{card.label}</p>
            </motion.div>
          ))}
        </div>

        {/* My Movies */}
        <h2 className="text-lg font-bold mb-4">My Submitted Movies</h2>
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="card p-5 skeleton h-40" />)}
          </div>
        ) : display.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {display.map((movie, i) => {
              const sc = statusConfig[movie.status]
              return (
                <motion.div key={movie._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }} className="card overflow-hidden">
                  <div className="relative h-32 overflow-hidden">
                    <img src={movie.poster || `https://picsum.photos/seed/${movie._id}/300/200`}
                      alt={movie.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent" />
                    <span className={`absolute top-2 right-2 badge text-xs border ${sc.cls}`}>
                      {sc.icon} {sc.label}
                    </span>
                    <div className="absolute bottom-2 left-3">
                      <h3 className="font-bold text-sm">{movie.title}</h3>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex flex-wrap gap-1 mb-3">
                      {movie.genre?.map(g => (
                        <span key={g} className="badge bg-surface-2 text-white/60 text-xs">{g}</span>
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted">
                      <span className="flex items-center gap-1"><FiEye /> {movie.views || 0} views</span>
                      {movie.rating && (
                        <span className="flex items-center gap-1"><FiStar className="text-yellow-400 fill-current" /> {movie.rating}</span>
                      )}
                      <span>{new Date(movie.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                    {movie.status === 'rejected' && (
                      <Link to="/contributor/submit" className="mt-3 block text-center text-xs bg-primary/10 text-primary border border-primary/20 rounded-lg py-1.5 hover:bg-primary/20 transition-all">
                        Resubmit
                      </Link>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        ) : (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-4">🎬</div>
            <h3 className="text-xl font-bold mb-2">No movies submitted yet</h3>
            <p className="text-muted text-sm mb-6">Start contributing to the CineBook community!</p>
            <Link to="/contributor/submit" className="btn-primary">Submit Your First Movie</Link>
          </div>
        )}
      </div>
    </div>
  )
}
