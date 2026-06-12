// src/pages/admin/AdminBookings.jsx
import { useEffect, useState } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { FiSearch, FiTrash2, FiEye } from 'react-icons/fi'

const DEMO_BOOKINGS = [
  { _id: 'b1', bookingId: 'CB4F2A9X', user: { name: 'Rahul Sharma', email: 'rahul@example.com' }, movie: { title: 'Interstellar' }, theater: { name: 'PVR IMAX Mumbai' }, seats: ['D5', 'D6'], totalAmount: 710, status: 'confirmed', createdAt: '2024-11-04T14:30:00Z' },
  { _id: 'b2', bookingId: 'CB8D3K1M', user: { name: 'Priya Patel', email: 'priya@example.com' }, movie: { title: 'Stree 2' }, theater: { name: 'INOX Megaplex Delhi' }, seats: ['F7', 'F8', 'F9'], totalAmount: 1050, status: 'confirmed', createdAt: '2024-10-26T11:15:00Z' },
  { _id: 'b3', bookingId: 'CB1T9R5W', user: { name: 'Amit Kumar', email: 'amit@example.com' }, movie: { title: 'Kalki 2898 AD' }, theater: { name: 'Cinepolis Hyderabad' }, seats: ['B3'], totalAmount: 400, status: 'cancelled', createdAt: '2024-09-15T09:00:00Z' },
  { _id: 'b4', bookingId: 'CB7M2P4Q', user: { name: 'Sneha Reddy', email: 'sneha@example.com' }, movie: { title: 'Animal' }, theater: { name: 'PVR Gold Chennai' }, seats: ['H1', 'H2'], totalAmount: 580, status: 'confirmed', createdAt: '2024-11-01T16:45:00Z' },
  { _id: 'b5', bookingId: 'CB5N8Q2R', user: { name: 'Vikram Das', email: 'vikram@example.com' }, movie: { title: 'Jawan' }, theater: { name: 'INOX Kolkata' }, seats: ['C4', 'C5', 'C6'], totalAmount: 850, status: 'confirmed', createdAt: '2024-10-30T19:00:00Z' },
]

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await api.get('/admin/bookings')
        setBookings(data.bookings || data)
      } catch {}
      setLoading(false)
    }
    load()
  }, [])

  const handleCancel = async (id) => {
    if (!confirm('Cancel this booking?')) return
    try {
      await api.delete(`/bookings/${id}`)
      setBookings(b => b.map(x => x._id === id ? { ...x, status: 'cancelled' } : x))
      toast.success('Booking cancelled')
    } catch { toast.error('Failed') }
  }

  const display = (bookings.length ? bookings : DEMO_BOOKINGS).filter(b => {
    const q = search.toLowerCase()
    const matchSearch = !q || b.bookingId?.toLowerCase().includes(q) ||
      b.user?.name?.toLowerCase().includes(q) || b.movie?.title?.toLowerCase().includes(q)
    const matchStatus = !statusFilter || b.status === statusFilter
    return matchSearch && matchStatus
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-1">Bookings</h1>
        <p className="text-muted text-sm">{display.length} bookings</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by ID, user, movie..." className="input pl-9 py-2.5 text-sm" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input w-40 py-2.5 text-sm">
          <option value="">All Status</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-2">
              <tr className="text-left text-xs text-muted">
                {['Booking ID', 'User', 'Movie', 'Theater', 'Seats', 'Amount', 'Status', 'Date', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 font-semibold whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}><td colSpan={9} className="px-4 py-3"><div className="skeleton h-8 rounded" /></td></tr>
              )) : display.map(b => (
                <tr key={b._id} className="hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3 font-mono text-primary text-xs">{b.bookingId}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-xs">{b.user?.name}</p>
                    <p className="text-[11px] text-muted">{b.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs">{b.movie?.title}</td>
                  <td className="px-4 py-3 text-xs text-muted">{b.theater?.name}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-0.5">
                      {b.seats?.map(s => (
                        <span key={s} className="badge bg-surface-2 text-white/60 text-[10px] font-mono">{s}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-xs">₹{b.totalAmount?.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${b.status === 'confirmed' ? 'bg-green-500/20 text-green-400' : b.status === 'cancelled' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted whitespace-nowrap">
                    {new Date(b.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    {b.status === 'confirmed' && (
                      <button onClick={() => handleCancel(b._id)}
                        className="p-1.5 rounded-lg hover:bg-red-500/20 text-muted hover:text-red-400 transition-all">
                        <FiTrash2 className="text-sm" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
