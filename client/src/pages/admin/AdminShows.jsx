// src/pages/admin/AdminShows.jsx
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { FiPlus, FiEdit2, FiTrash2, FiX, FiCalendar } from 'react-icons/fi'

const EMPTY_FORM = { movieId: '', theaterId: '', screenId: '', date: '', timings: ['10:00', '14:00', '18:00', '22:00'], prices: { silver: 150, gold: 250, platinum: 400, vip: 700 } }

export default function AdminShows() {
  const [shows, setShows] = useState([])
  const [movies, setMovies] = useState([])
  const [theaters, setTheaters] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [editItem, setEditItem] = useState(null)

  const DEMO_SHOWS = [
    { _id: '1', movie: { title: 'Interstellar' }, theater: { name: 'PVR IMAX Mumbai' }, date: '2024-11-10', timings: ['10:00', '14:00', '18:00'], status: 'active' },
    { _id: '2', movie: { title: 'Stree 2' }, theater: { name: 'INOX Delhi' }, date: '2024-11-10', timings: ['11:00', '15:00', '19:30'], status: 'active' },
    { _id: '3', movie: { title: 'Kalki 2898' }, theater: { name: 'Cinepolis Hyderabad' }, date: '2024-11-11', timings: ['09:30', '13:30', '17:30', '21:30'], status: 'active' },
  ]

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [showsRes, moviesRes, theatersRes] = await Promise.all([
          api.get('/shows?limit=20'),
          api.get('/movies?status=approved&limit=100'),
          api.get('/theaters'),
        ])
        setShows(showsRes.data || [])
        setMovies(moviesRes.data?.movies || moviesRes.data || [])
        setTheaters(theatersRes.data || [])
      } catch {}
      setLoading(false)
    }
    load()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editItem) {
        await api.put(`/shows/${editItem._id}`, form)
        toast.success('Show updated!')
      } else {
        await api.post('/shows', form)
        toast.success('Show created!')
      }
      setModalOpen(false)
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setSaving(false)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this show?')) return
    try {
      await api.delete(`/shows/${id}`)
      setShows(s => s.filter(x => x._id !== id))
      toast.success('Show deleted')
    } catch { toast.error('Failed') }
  }

  const displayShows = shows.length ? shows : DEMO_SHOWS

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Shows</h1>
          <p className="text-muted text-sm">{displayShows.length} shows scheduled</p>
        </div>
        <button onClick={() => { setEditItem(null); setForm(EMPTY_FORM); setModalOpen(true) }} className="btn-primary flex items-center gap-2">
          <FiPlus /> Create Show
        </button>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-surface-2">
            <tr className="text-left text-xs text-muted">
              {['Movie', 'Theater', 'Date', 'Timings', 'Status', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="skeleton h-8 rounded" /></td></tr>
            )) : displayShows.map((show) => (
              <tr key={show._id} className="hover:bg-white/2 transition-colors">
                <td className="px-4 py-3 font-medium">{show.movie?.title}</td>
                <td className="px-4 py-3 text-muted text-xs">{show.theater?.name}</td>
                <td className="px-4 py-3 text-muted text-xs">
                  <span className="flex items-center gap-1"><FiCalendar className="text-xs" />{show.date}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {show.timings?.map(t => (
                      <span key={t} className="badge bg-surface-2 text-white/70 text-xs font-mono">{t}</span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`badge text-xs ${show.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                    {show.status || 'active'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => { setEditItem(show); setForm({ ...EMPTY_FORM, ...show }); setModalOpen(true) }}
                      className="p-1.5 rounded-lg hover:bg-blue-500/20 text-muted hover:text-blue-400 transition-all">
                      <FiEdit2 className="text-sm" />
                    </button>
                    <button onClick={() => handleDelete(show._id)}
                      className="p-1.5 rounded-lg hover:bg-red-500/20 text-muted hover:text-red-400 transition-all">
                      <FiTrash2 className="text-sm" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && setModalOpen(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="w-full max-w-lg bg-surface rounded-2xl border border-white/10">
              <div className="flex items-center justify-between p-5 border-b border-white/10">
                <h2 className="font-bold">{editItem ? 'Edit Show' : 'Create Show'}</h2>
                <button onClick={() => setModalOpen(false)} className="p-1.5 hover:bg-white/10 rounded-lg"><FiX /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                <div>
                  <label className="label">Movie</label>
                  <select value={form.movieId} onChange={e => setForm(p => ({ ...p, movieId: e.target.value }))} className="input" required>
                    <option value="">Select Movie</option>
                    {movies.map(m => <option key={m._id} value={m._id}>{m.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Theater</label>
                  <select value={form.theaterId} onChange={e => setForm(p => ({ ...p, theaterId: e.target.value }))} className="input" required>
                    <option value="">Select Theater</option>
                    {theaters.map(t => <option key={t._id} value={t._id}>{t.name} — {t.city}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Date</label>
                  <input type="date" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} className="input" required />
                </div>
                <div>
                  <label className="label">Timings (comma separated)</label>
                  <input value={form.timings?.join(', ')}
                    onChange={e => setForm(p => ({ ...p, timings: e.target.value.split(',').map(t => t.trim()) }))}
                    className="input" placeholder="10:00, 14:00, 18:00, 22:00" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {['silver', 'gold', 'platinum', 'vip'].map(cat => (
                    <div key={cat}>
                      <label className="label capitalize">{cat} Price (₹)</label>
                      <input type="number" value={form.prices?.[cat] || ''}
                        onChange={e => setForm(p => ({ ...p, prices: { ...p.prices, [cat]: Number(e.target.value) } }))}
                        className="input" placeholder="0" />
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary flex-1">
                    {saving ? 'Saving...' : editItem ? 'Update Show' : 'Create Show'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
