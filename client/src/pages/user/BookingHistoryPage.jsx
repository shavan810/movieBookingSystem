// src/pages/user/BookingHistoryPage.jsx
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { fetchMyBookings } from '../../store/slices/bookingSlice'
import { FiCalendar, FiMapPin, FiClock, FiChevronRight, FiX } from 'react-icons/fi'
import api from '../../services/api'
import toast from 'react-hot-toast'

// Demo bookings
const DEMO_BOOKINGS = [
  {
    _id: 'bk1', bookingId: 'CB4F2A9X',
    movie: { title: 'Interstellar', poster: 'https://picsum.photos/seed/inter/200/300', genre: ['Sci-Fi'] },
    theater: { name: 'PVR IMAX Mumbai' }, showTime: '7:30 PM',
    showDate: 'Mon, 4 Nov 2024', seats: ['D5', 'D6'], totalAmount: 710, status: 'confirmed',
  },
  {
    _id: 'bk2', bookingId: 'CB8D3K1M',
    movie: { title: 'Stree 2', poster: 'https://picsum.photos/seed/stree/200/300', genre: ['Horror', 'Comedy'] },
    theater: { name: 'INOX Megaplex Delhi' }, showTime: '3:15 PM',
    showDate: 'Sat, 26 Oct 2024', seats: ['F7', 'F8', 'F9'], totalAmount: 1050, status: 'confirmed',
  },
  {
    _id: 'bk3', bookingId: 'CB1T9R5W',
    movie: { title: 'Kalki 2898 AD', poster: 'https://picsum.photos/seed/kalki2/200/300', genre: ['Action'] },
    theater: { name: 'Cinepolis Hyderabad' }, showTime: '11:00 AM',
    showDate: 'Sun, 15 Sep 2024', seats: ['B3'], totalAmount: 400, status: 'cancelled',
  },
]

export default function BookingHistoryPage() {
  const dispatch = useDispatch()
  const { myBookings, loading } = useSelector(s => s.booking)

  useEffect(() => { dispatch(fetchMyBookings()) }, [dispatch])

  const bookings = myBookings.length ? myBookings : DEMO_BOOKINGS

  const handleCancel = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return
    try {
      await api.delete(`/bookings/${bookingId}`)
      toast.success('Booking cancelled. Refund will be processed in 5-7 days.')
      dispatch(fetchMyBookings())
    } catch { toast.error('Cancellation failed') }
  }

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold mb-1">My Bookings</h1>
            <p className="text-muted text-sm">{bookings.length} booking{bookings.length !== 1 ? 's' : ''} found</p>
          </div>
          <Link to="/movies" className="btn-primary text-sm py-2.5 px-5">+ Book More</Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => <div key={i} className="card p-5 skeleton h-28" />)}
          </div>
        ) : bookings.length > 0 ? (
          <div className="space-y-4">
            {bookings.map((booking, i) => (
              <motion.div key={booking._id}
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="card p-5 hover:border-white/15 transition-all"
              >
                <div className="flex gap-4 flex-wrap sm:flex-nowrap">
                  <img
                    src={booking.movie?.poster || `https://picsum.photos/seed/${booking._id}/200/300`}
                    alt={booking.movie?.title}
                    className="w-16 h-22 object-cover rounded-lg flex-shrink-0 hidden sm:block"
                    style={{ height: '88px' }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-lg">{booking.movie?.title}</h3>
                          <span className={`badge text-xs ${
                            booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400' :
                            booking.status === 'cancelled' ? 'bg-red-500/20 text-red-400' :
                            'bg-yellow-500/20 text-yellow-400'
                          }`}>
                            {booking.status === 'confirmed' ? '✓' : booking.status === 'cancelled' ? '✕' : '⏳'} {booking.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-3 text-sm text-muted mb-2">
                          <span className="flex items-center gap-1"><FiMapPin className="text-xs" /> {booking.theater?.name}</span>
                          <span className="flex items-center gap-1"><FiCalendar className="text-xs" /> {booking.showDate}</span>
                          <span className="flex items-center gap-1"><FiClock className="text-xs" /> {booking.showTime}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {(booking.seats || []).map(s => (
                            <span key={s} className="badge bg-surface-2 text-white/70 text-xs font-mono">{s}</span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-xl font-bold">₹{booking.totalAmount?.toLocaleString('en-IN')}</p>
                        <p className="text-xs text-muted font-mono mt-0.5">{booking.bookingId}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 mt-4 pt-4 border-t border-white/5">
                  <Link to={`/booking/${booking._id}`}
                    className="flex items-center gap-1.5 text-sm text-primary hover:underline">
                    View Ticket <FiChevronRight className="text-xs" />
                  </Link>
                  {booking.status === 'confirmed' && (
                    <button onClick={() => handleCancel(booking._id)}
                      className="flex items-center gap-1.5 text-sm text-red-400 hover:text-red-300 transition-colors">
                      <FiX className="text-xs" /> Cancel
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="card p-16 text-center">
            <div className="text-6xl mb-4">🎟</div>
            <h3 className="text-xl font-bold mb-2">No bookings yet</h3>
            <p className="text-muted text-sm mb-6">Start exploring movies and book your first ticket!</p>
            <Link to="/movies" className="btn-primary">Browse Movies</Link>
          </div>
        )}
      </div>
    </div>
  )
}
