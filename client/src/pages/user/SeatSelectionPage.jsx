// src/pages/user/SeatSelectionPage.jsx
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { toggleSeat, clearSeats } from '../../store/slices/bookingSlice'
import { joinShowRoom, leaveShowRoom, onSeatUpdate, offSeatUpdate, connectSocket } from '../../services/socket'
import { FiArrowLeft, FiMonitor } from 'react-icons/fi'

// Seat categories with colors and pricing
const SEAT_CATEGORIES = {
  silver: { label: 'Silver', price: 150, color: 'border-slate-400/60 bg-slate-500/20 hover:bg-slate-400/30', selected: 'bg-slate-400 border-slate-300 text-slate-900', booked: 'bg-slate-600/30 border-slate-600/20 cursor-not-allowed opacity-40' },
  gold: { label: 'Gold', price: 250, color: 'border-yellow-500/60 bg-yellow-500/10 hover:bg-yellow-500/20', selected: 'bg-yellow-400 border-yellow-300 text-yellow-900', booked: 'bg-yellow-600/20 border-yellow-600/10 cursor-not-allowed opacity-40' },
  platinum: { label: 'Platinum', price: 400, color: 'border-purple-500/60 bg-purple-500/10 hover:bg-purple-500/20', selected: 'bg-purple-400 border-purple-300 text-purple-900', booked: 'bg-purple-600/20 border-purple-600/10 cursor-not-allowed opacity-40' },
  vip: { label: 'VIP', price: 700, color: 'border-primary/60 bg-primary/10 hover:bg-primary/20', selected: 'bg-primary border-primary-dark text-white', booked: 'bg-red-900/20 border-red-900/10 cursor-not-allowed opacity-40' },
}

// Generate demo seat layout
function generateSeats() {
  const layout = []
  const rows = 'ABCDEFGHIJ'.split('')
  rows.forEach((row, ri) => {
    const seatsPerRow = 14
    const category = ri < 2 ? 'vip' : ri < 5 ? 'platinum' : ri < 8 ? 'gold' : 'silver'
    const seats = Array.from({ length: seatsPerRow }, (_, si) => ({
      _id: `${row}${si + 1}`,
      row,
      number: si + 1,
      category,
      isBooked: Math.random() < 0.25,
      isReserved: Math.random() < 0.05,
    }))
    layout.push({ row, seats, category })
  })
  return layout
}

export default function SeatSelectionPage() {
  const { showId } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { selectedSeats, selectedShow } = useSelector(s => s.booking)
  const { user, token } = useSelector(s => s.auth)
  const [layout] = useState(generateSeats)
  const [bookedInRealtime, setBookedInRealtime] = useState(new Set())

  useEffect(() => {
    if (token) {
      const socket = connectSocket(token)
      joinShowRoom(showId)
      onSeatUpdate(({ seatId, status }) => {
        if (status === 'booked') setBookedInRealtime(prev => new Set([...prev, seatId]))
        else setBookedInRealtime(prev => { const s = new Set(prev); s.delete(seatId); return s })
      })
      return () => { leaveShowRoom(showId); offSeatUpdate() }
    }
    return () => dispatch(clearSeats())
  }, [showId, token])

  const handleSeatClick = (seat) => {
    if (seat.isBooked || seat.isReserved || bookedInRealtime.has(seat._id)) return
    const catInfo = SEAT_CATEGORIES[seat.category]
    dispatch(toggleSeat({ ...seat, price: catInfo.price }))
  }

  const totalAmount = selectedSeats.reduce((sum, s) => sum + (s.price || 0), 0)
  const isSelected = (seat) => selectedSeats.some(s => s._id === seat._id)

  const handleProceed = () => {
    if (selectedSeats.length === 0) return
    navigate('/payment')
  }

  return (
    <div className="min-h-screen pt-20 pb-32 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-muted hover:text-white text-sm mb-6 transition-colors">
          <FiArrowLeft /> Back
        </button>

        {/* Show info */}
        {selectedShow && (
          <div className="card p-4 mb-6 flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="font-semibold">{selectedShow.selectedTime || 'Show Time'}</p>
              <p className="text-xs text-muted">Select your seats below</p>
            </div>
            <div className="flex gap-2 text-xs text-muted">
              <span className="badge bg-green-500/20 text-green-400">Available</span>
              <span className="badge bg-surface-2 text-white/40">Booked</span>
              <span className="badge bg-primary/20 text-primary">Selected</span>
            </div>
          </div>
        )}

        {/* Screen */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-8 py-2 rounded-full text-xs text-muted mb-2">
            <FiMonitor /> SCREEN THIS WAY
          </div>
          <div className="h-1.5 bg-gradient-to-r from-transparent via-white/20 to-transparent rounded-full mx-auto max-w-2xl" />
        </div>

        {/* Seat Grid */}
        <div className="space-y-6 mb-8">
          {layout.map(({ row, seats, category }) => (
            <div key={row} className="flex items-center gap-3">
              {/* Category label + row letter */}
              <div className="w-20 text-right flex-shrink-0">
                <span className="text-xs text-muted font-mono">{row}</span>
                {seats[0].row === 'A' || seats[0].row === 'C' || seats[0].row === 'F' || seats[0].row === 'I' ? (
                  <div className="text-[9px] text-muted/60 mt-0.5">{SEAT_CATEGORIES[category]?.label}</div>
                ) : null}
              </div>

              {/* Seats */}
              <div className="flex gap-1.5 flex-wrap justify-center flex-1">
                {seats.map((seat, si) => {
                  const isBooked = seat.isBooked || bookedInRealtime.has(seat._id)
                  const isReserved = seat.isReserved
                  const sel = isSelected(seat)
                  const cat = SEAT_CATEGORIES[seat.category]

                  return (
                    <motion.button
                      key={seat._id}
                      whileHover={!isBooked && !isReserved ? { scale: 1.15 } : {}}
                      whileTap={!isBooked && !isReserved ? { scale: 0.9 } : {}}
                      onClick={() => handleSeatClick(seat)}
                      title={`${seat._id} — ₹${cat?.price}`}
                      className={`w-7 h-7 text-[9px] font-mono rounded-t-lg border transition-all duration-150 ${
                        isBooked || isReserved ? cat.booked
                        : sel ? cat.selected + ' scale-110 shadow-lg'
                        : cat.color
                      } ${si === 5 ? 'ml-3' : ''}`}
                    >
                      {isBooked ? '✕' : sel ? '✓' : seat.number}
                    </motion.button>
                  )
                })}
              </div>

              <div className="w-8 flex-shrink-0">
                <span className="text-xs text-muted font-mono">{row}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 justify-center mb-8">
          {Object.entries(SEAT_CATEGORIES).map(([key, cat]) => (
            <div key={key} className="flex items-center gap-2 text-xs text-muted">
              <div className={`w-5 h-5 rounded-t-md border ${cat.color}`} />
              <span>{cat.label} — ₹{cat.price}</span>
            </div>
          ))}
          <div className="flex items-center gap-2 text-xs text-muted">
            <div className="w-5 h-5 rounded-t-md bg-surface-2/50 border border-white/10 opacity-40" />
            <span>Booked</span>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      {selectedSeats.length > 0 && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-0 left-0 right-0 glass border-t border-white/10 px-4 py-4 z-40"
        >
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm text-muted mb-0.5">
                {selectedSeats.length} Seat{selectedSeats.length > 1 ? 's' : ''} Selected:
                <span className="text-white font-medium ml-1">
                  {selectedSeats.map(s => s._id).join(', ')}
                </span>
              </p>
              <p className="text-xl font-bold">
                ₹{totalAmount.toLocaleString('en-IN')}
                <span className="text-xs text-muted font-normal ml-1">(+ convenience fee)</span>
              </p>
            </div>
            <button onClick={handleProceed} className="btn-primary py-3 px-8 text-base animate-pulse-red">
              Proceed to Pay →
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
