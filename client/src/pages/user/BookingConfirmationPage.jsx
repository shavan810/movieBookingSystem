// src/pages/user/BookingConfirmationPage.jsx
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import api from '../../services/api'
import { useSelector } from 'react-redux'
import { FiDownload, FiShare2, FiCheck, FiCalendar, FiMapPin, FiClock } from 'react-icons/fi'
import { MdLocalMovies } from 'react-icons/md'

// Demo booking data for preview
const DEMO_BOOKING = {
  _id: 'demo_booking_123',
  bookingId: 'CB' + Math.random().toString(36).substr(2, 8).toUpperCase(),
  movie: { title: 'Interstellar', poster: 'https://picsum.photos/seed/interstellar/300/450', duration: 169, genre: ['Sci-Fi', 'Drama'] },
  theater: { name: 'PVR Cinemas IMAX', address: 'Phoenix Mall, Mumbai' },
  showTime: '7:30 PM',
  showDate: new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
  seats: ['D5', 'D6', 'D7'],
  totalAmount: 1110,
  status: 'confirmed',
  createdAt: new Date().toISOString(),
}

export default function BookingConfirmationPage() {
  const { bookingId } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const { currentBooking } = useSelector(s => s.booking)

  useEffect(() => {
    const load = async () => {
      if (bookingId === 'demo_booking_123' || bookingId?.startsWith('demo')) {
        setBooking(DEMO_BOOKING)
        setLoading(false)
        return
      }
      try {
        if (currentBooking?._id === bookingId) {
          setBooking(currentBooking)
        } else {
          const { data } = await api.get(`/bookings/${bookingId}`)
          setBooking(data)
        }
      } catch { setBooking(DEMO_BOOKING) }
      setLoading(false)
    }
    load()
  }, [bookingId])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
    </div>
  )

  const b = booking || DEMO_BOOKING

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto">
        {/* Success Animation */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 15, stiffness: 200 }}
          className="text-center mb-8"
        >
          <div className="w-20 h-20 bg-green-500/20 border-2 border-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiCheck className="text-green-400 text-3xl" />
          </div>
          <h1 className="text-2xl font-bold mb-1">Booking Confirmed!</h1>
          <p className="text-muted text-sm">Your tickets have been booked successfully</p>
        </motion.div>

        {/* Ticket Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="relative"
        >
          <div className="bg-surface border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
            {/* Ticket Top */}
            <div className="relative p-6 bg-gradient-to-r from-primary/10 to-transparent">
              <div className="flex gap-4">
                <img
                  src={b.movie?.poster || `https://picsum.photos/seed/${b._id}/200/300`}
                  alt={b.movie?.title}
                  className="w-20 h-28 object-cover rounded-xl flex-shrink-0 shadow-lg"
                />
                <div>
                  <div className="badge bg-green-500/20 text-green-400 mb-2 text-xs">✓ CONFIRMED</div>
                  <h2 className="font-bold text-xl leading-tight">{b.movie?.title}</h2>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {b.movie?.genre?.map(g => (
                      <span key={g} className="badge bg-white/10 text-white/60 text-xs">{g}</span>
                    ))}
                  </div>
                  <p className="text-xs text-muted mt-2">{b.movie?.duration} min</p>
                </div>
              </div>
            </div>

            {/* Divider with holes */}
            <div className="relative flex items-center">
              <div className="w-6 h-6 bg-bg rounded-full -ml-3 flex-shrink-0" />
              <div className="flex-1 border-t-2 border-dashed border-white/10 mx-2" />
              <div className="w-6 h-6 bg-bg rounded-full -mr-3 flex-shrink-0" />
            </div>

            {/* Ticket Details */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted text-xs mb-1 flex items-center gap-1"><FiCalendar className="text-xs" /> Date</p>
                  <p className="font-semibold">{b.showDate}</p>
                </div>
                <div>
                  <p className="text-muted text-xs mb-1 flex items-center gap-1"><FiClock className="text-xs" /> Time</p>
                  <p className="font-semibold">{b.showTime}</p>
                </div>
                <div>
                  <p className="text-muted text-xs mb-1 flex items-center gap-1"><FiMapPin className="text-xs" /> Theater</p>
                  <p className="font-semibold text-sm">{b.theater?.name}</p>
                  <p className="text-xs text-muted">{b.theater?.address}</p>
                </div>
                <div>
                  <p className="text-muted text-xs mb-1">Seats</p>
                  <div className="flex flex-wrap gap-1">
                    {(b.seats || []).map(s => (
                      <span key={s} className="badge bg-primary/20 text-primary text-xs font-mono">{s}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-white/10" />

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted">Booking ID</p>
                  <p className="font-mono font-bold text-sm text-primary">{b.bookingId || b._id}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted">Total Paid</p>
                  <p className="font-bold text-xl">₹{b.totalAmount?.toLocaleString('en-IN')}</p>
                </div>
              </div>
            </div>

            {/* Divider with holes */}
            <div className="relative flex items-center">
              <div className="w-6 h-6 bg-bg rounded-full -ml-3 flex-shrink-0" />
              <div className="flex-1 border-t-2 border-dashed border-white/10 mx-2" />
              <div className="w-6 h-6 bg-bg rounded-full -mr-3 flex-shrink-0" />
            </div>

            {/* QR Code */}
            <div className="p-6 text-center">
              <div className="inline-flex flex-col items-center gap-3">
                <div className="bg-white p-3 rounded-xl">
                  <QRCodeSVG
                    value={JSON.stringify({
                      bookingId: b.bookingId || b._id,
                      movie: b.movie?.title,
                      seats: b.seats,
                      time: b.showTime,
                    })}
                    size={140}
                    level="M"
                  />
                </div>
                <p className="text-xs text-muted">Show this QR code at the theater entrance</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex gap-3 mt-6"
        >
          <button className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm py-3">
            <FiDownload /> Download Ticket
          </button>
          <button className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm py-3">
            <FiShare2 /> Share
          </button>
        </motion.div>

        <div className="flex gap-3 mt-3">
          <Link to="/bookings" className="btn-ghost flex-1 text-center text-sm py-3">
            View All Bookings
          </Link>
          <Link to="/movies" className="btn-primary flex-1 text-center text-sm py-3">
            Book More Tickets
          </Link>
        </div>
      </div>
    </div>
  )
}
