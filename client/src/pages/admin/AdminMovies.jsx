// src/pages/admin/AdminMovies.jsx
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiX, FiStar } from 'react-icons/fi'

const EMPTY_FORM = {
  title: '', description: '', genre: [], language: 'Hindi',
  duration: '', releaseDate: '', poster: '', banner: '', trailer: '',
  director: '', cast: '', rating: '', category: 'UA', status: 'approved',
}

const GENRES = ['Action', 'Comedy', 'Drama', 'Horror', 'Thriller', 'Romance', 'Sci-Fi', 'Animation', 'Documentary']

export default function AdminMovies() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editMovie, setEditMovie] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/movies?limit=50')
      setMovies(data.movies || data)
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const openAdd = () => { setEditMovie(null); setForm(EMPTY_FORM); setModalOpen(true) }
  const openEdit = (movie) => {
    setEditMovie(movie)
    setForm({
      ...EMPTY_FORM, ...movie,
      genre: movie.genre || [],
      cast: Array.isArray(movie.cast) ? movie.cast.join(', ') : movie.cast || '',
      releaseDate: movie.releaseDate ? movie.releaseDate.slice(0, 10) : '',
    })
    setModalOpen(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this movie?')) return
    try {
      await api.delete(`/movies/${id}`)
      toast.success('Movie deleted')
      setMovies(m => m.filter(x => x._id !== id))
    } catch { toast.error('Failed to delete') }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      ...form,
      cast: form.cast.split(',').map(s => s.trim()).filter(Boolean),
      duration: Number(form.duration),
      rating: Number(form.rating),
    }
    try {
      if (editMovie) {
        const { data } = await api.put(`/movies/${editMovie._id}`, payload)
        setMovies(m => m.map(x => x._id === editMovie._id ? data : x))
        toast.success('Movie updated!')
      } else {
        const { data } = await api.post('/movies', payload)
        setMovies(m => [data, ...m])
        toast.success('Movie added!')
      }
      setModalOpen(false)
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setSaving(false)
  }

  const toggleGenre = (g) => {
    setForm(p => ({
      ...p,
      genre: p.genre.includes(g) ? p.genre.filter(x => x !== g) : [...p.genre, g]
    }))
  }

  const filtered = movies.filter(m =>
    m.title?.toLowerCase().includes(search.toLowerCase()) ||
    m.language?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Movies</h1>
          <p className="text-muted text-sm">{movies.length} total movies</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <FiPlus /> Add Movie
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search movies..." className="input pl-9 py-2.5 text-sm" />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-2">
              <tr className="text-left text-xs text-muted">
                {['Movie', 'Genre', 'Language', 'Rating', 'Status', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? Array.from({ length: 8 }).map((_, i) => (
                <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="skeleton h-8 rounded" /></td></tr>
              )) : filtered.map((movie) => (
                <tr key={movie._id} className="hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={movie.poster || `https://picsum.photos/seed/${movie._id}/40/60`}
                        alt={movie.title} className="w-8 h-12 object-cover rounded" />
                      <div>
                        <p className="font-medium line-clamp-1">{movie.title}</p>
                        <p className="text-xs text-muted">{movie.duration}m • {movie.director}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {movie.genre?.slice(0, 2).map(g => (
                        <span key={g} className="badge bg-surface-2 text-white/60 text-xs">{g}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">{movie.language}</td>
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-1">
                      <FiStar className="text-yellow-400 text-xs fill-current" />
                      {movie.rating || '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${
                      movie.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                      movie.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                      'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {movie.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(movie)}
                        className="p-1.5 rounded-lg hover:bg-blue-500/20 text-muted hover:text-blue-400 transition-all">
                        <FiEdit2 className="text-sm" />
                      </button>
                      <button onClick={() => handleDelete(movie._id)}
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
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && setModalOpen(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-2xl bg-surface rounded-2xl border border-white/10 overflow-hidden max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between p-5 border-b border-white/10">
                <h2 className="font-bold text-lg">{editMovie ? 'Edit Movie' : 'Add New Movie'}</h2>
                <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 transition-all">
                  <FiX />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="label">Title *</label>
                    <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                      className="input" required placeholder="Movie title" />
                  </div>
                  <div className="col-span-2">
                    <label className="label">Description</label>
                    <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                      className="input resize-none" rows={3} placeholder="Synopsis..." />
                  </div>
                  <div>
                    <label className="label">Language</label>
                    <select value={form.language} onChange={e => setForm(p => ({ ...p, language: e.target.value }))} className="input">
                      {['Hindi', 'English', 'Tamil', 'Telugu', 'Malayalam', 'Kannada'].map(l => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Duration (min)</label>
                    <input type="number" value={form.duration} onChange={e => setForm(p => ({ ...p, duration: e.target.value }))}
                      className="input" placeholder="120" />
                  </div>
                  <div>
                    <label className="label">Release Date</label>
                    <input type="date" value={form.releaseDate} onChange={e => setForm(p => ({ ...p, releaseDate: e.target.value }))}
                      className="input" />
                  </div>
                  <div>
                    <label className="label">Rating (0-10)</label>
                    <input type="number" step="0.1" min="0" max="10" value={form.rating}
                      onChange={e => setForm(p => ({ ...p, rating: e.target.value }))} className="input" placeholder="8.5" />
                  </div>
                  <div>
                    <label className="label">Director</label>
                    <input value={form.director} onChange={e => setForm(p => ({ ...p, director: e.target.value }))}
                      className="input" placeholder="Director name" />
                  </div>
                  <div>
                    <label className="label">Category</label>
                    <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} className="input">
                      {['U', 'UA', 'A', 'S'].map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="label">Cast (comma separated)</label>
                    <input value={form.cast} onChange={e => setForm(p => ({ ...p, cast: e.target.value }))}
                      className="input" placeholder="Actor 1, Actor 2, ..." />
                  </div>
                  <div className="col-span-2">
                    <label className="label">Poster URL</label>
                    <input value={form.poster} onChange={e => setForm(p => ({ ...p, poster: e.target.value }))}
                      className="input" placeholder="https://..." />
                  </div>
                  <div className="col-span-2">
                    <label className="label">Banner URL</label>
                    <input value={form.banner} onChange={e => setForm(p => ({ ...p, banner: e.target.value }))}
                      className="input" placeholder="https://..." />
                  </div>
                  <div className="col-span-2">
                    <label className="label">Trailer URL (YouTube)</label>
                    <input value={form.trailer} onChange={e => setForm(p => ({ ...p, trailer: e.target.value }))}
                      className="input" placeholder="https://youtube.com/watch?v=..." />
                  </div>
                  <div className="col-span-2">
                    <label className="label">Genre</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {GENRES.map(g => (
                        <button key={g} type="button" onClick={() => toggleGenre(g)}
                          className={`badge text-xs cursor-pointer transition-all ${form.genre.includes(g) ? 'bg-primary text-white' : 'bg-surface-2 text-white/60'}`}>
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="label">Status</label>
                    <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="input">
                      <option value="approved">Approved</option>
                      <option value="pending">Pending</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary flex-1">
                    {saving ? 'Saving...' : editMovie ? 'Update Movie' : 'Add Movie'}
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
