// src/pages/user/TheaterSelectionPage.jsx
import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import api from '../../services/api'
import { setSelectedShow, setSelectedTheater } from '../../store/slices/bookingSlice'
import { FiMapPin, FiCalendar, FiClock, FiArrowLeft } from 'react-icons/fi'

export default function TheaterSelectionPage() {
  const { id: movieId } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [movie, setMovie] = useState(null)
  const [theaters, setTheaters] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(0)

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return d
  })

  useEffect(() => {
    const loadData = async () => {
      try {
        const [movieRes, theaterRes] = await Promise.all([
          api.get(`/movies/${movieId}`),
          api.get(`/theaters?movieId=${movieId}`)
        ])
        setMovie(movieRes.data)
        setTheaters(theaterRes.data)
      } catch {}
      setLoading(false)
    }
    loadData()
  }, [movieId])

  const handleSelectShow = (show, theater, time) => {
    dispatch(setSelectedShow({ ...show, selectedTime: time }))
    dispatch(setSelectedTheater(theater))
    navigate(`/shows/${show._id}/seats`)
  }

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Back + Movie Info */}
        <Link to={`/movies/${movieId}`} className="flex items-center gap-2 text-muted hover:text-white text-sm mb-6 transition-colors">
          <FiArrowLeft /> Back to movie
        </Link>

        {movie && (
          <div className="flex items-center gap-4 mb-8 p-4 glass rounded-xl">
            <img src={movie.poster || `https://picsum.photos/seed/${movieId}/100/150`} alt={movie.title}
              className="w-16 h-24 object-cover rounded-lg" />
            <div>
              <h1 className="text-xl font-bold">{movie.title}</h1>
              <div className="flex gap-3 text-sm text-muted mt-1">
                <span>{movie.language}</span>
                <span>•</span>
                <span>{movie.duration} min</span>
                <span>•</span>
                <span>{movie.genre?.join(', ')}</span>
              </div>
            </div>
          </div>
        )}

        {/* Date Selection */}
        <div className="mb-6">
          <h2 className="font-semibold mb-3 text-white/80 text-sm uppercase tracking-wider">Select Date</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {dates.map((d, i) => (
              <button key={i} onClick={() => setSelectedDate(i)}
                className={`flex-shrink-0 flex flex-col items-center px-5 py-3 rounded-xl border transition-all
                  ${selectedDate === i ? 'bg-primary border-primary text-white' : 'border-white/10 text-muted hover:border-white/30 bg-surface'}`}
              >
                <span className="text-xs uppercase">{d.toLocaleDateString('en', { weekday: 'short' })}</span>
                <span className="text-xl font-bold">{d.getDate()}</span>
                <span className="text-xs">{d.toLocaleDateString('en', { month: 'short' })}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Theaters */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="card p-5">
                <div className="skeleton h-5 w-48 mb-2 rounded" />
                <div className="skeleton h-4 w-32 mb-4 rounded" />
                <div className="flex gap-2">
                  {[1,2,3].map(j => <div key={j} className="skeleton h-10 w-20 rounded-lg" />)}
                </div>
              </div>
            ))}
          </div>
        ) : theaters.length > 0 ? (
          <div className="space-y-4">
            {theaters.map((theater, ti) => (
              <motion.div key={theater._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: ti * 0.08 }} className="card p-5">
                <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
                  <div>
                    <h3 className="font-bold text-lg">{theater.name}</h3>
                    <p className="text-sm text-muted flex items-center gap-1">
                      <FiMapPin className="text-xs" /> {theater.address}
                    </p>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <span className="badge bg-green-500/20 text-green-400">M-Ticket</span>
                    <span className="badge bg-blue-500/20 text-blue-400">Food & Bev</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  {['10:00 AM', '2:00 PM', '6:00 PM', '10:00 PM'].map((time, i) => (
                    <button key={i}
                      onClick={() => handleSelectShow(
                        { _id: `show_${theater._id}_${i}`, movieId, theaterId: theater._id, timings: [time] },
                        theater, time
                      )}
                      className="px-4 py-2.5 border border-white/20 text-sm rounded-lg hover:border-primary hover:text-primary transition-all font-medium flex items-center gap-2">
                      <FiClock className="text-xs" /> {time}
                    </button>
                  ))}
                </div>

                <div className="flex gap-4 mt-4 pt-4 border-t border-white/5 text-xs text-muted">
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-surface-2 border border-white/20" />
                    Silver — ₹150
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-yellow-500/30 border border-yellow-500/50" />
                    Gold — ₹250
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-purple-500/30 border border-purple-500/50" />
                    Platinum — ₹400
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-4">🎭</div>
            <h3 className="text-lg font-bold mb-2">No theaters available</h3>
            <p className="text-muted text-sm">No shows scheduled for this date. Try another date.</p>
          </div>
        )}
      </div>
    </div>
  )
}
