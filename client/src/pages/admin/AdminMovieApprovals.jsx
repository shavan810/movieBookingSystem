// src/pages/admin/AdminMovieApprovals.jsx
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { FiCheck, FiX, FiEye, FiClock, FiUser } from 'react-icons/fi'

const DEMO_SUBMISSIONS = [
  { _id: 's1', title: 'Pushpa 2: The Rule', poster: 'https://picsum.photos/seed/pushpa2/200/300', genre: ['Action', 'Drama'], language: 'Telugu', duration: 165, releaseDate: '2024-12-05', director: 'Sukumar', uploadedBy: { name: 'Ravi Teja', email: 'ravi@example.com' }, status: 'pending', views: 0, createdAt: '2024-11-01T10:00:00Z', description: 'The sequel to the blockbuster Pushpa: The Rise.' },
  { _id: 's2', title: 'Fighter', poster: 'https://picsum.photos/seed/fighter/200/300', genre: ['Action'], language: 'Hindi', duration: 155, releaseDate: '2024-01-25', director: 'Siddharth Anand', uploadedBy: { name: 'Priya Sharma', email: 'priya@example.com' }, status: 'pending', views: 0, createdAt: '2024-11-02T14:00:00Z', description: 'India\'s first aerial action franchise.' },
  { _id: 's3', title: 'Merry Christmas', poster: 'https://picsum.photos/seed/xmas/200/300', genre: ['Thriller', 'Drama'], language: 'Hindi', duration: 133, releaseDate: '2024-01-12', director: 'Sriram Raghavan', uploadedBy: { name: 'Arjun Kumar', email: 'arjun@example.com' }, status: 'approved', views: 1240, createdAt: '2024-10-30T09:00:00Z', description: 'A festive thriller set on Christmas Eve.' },
]

export default function AdminMovieApprovals() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('pending')
  const [previewMovie, setPreviewMovie] = useState(null)
  const [rejectNote, setRejectNote] = useState('')
  const [rejectTarget, setRejectTarget] = useState(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await api.get('/admin/submitted-movies')
        setMovies(data)
      } catch {}
      setLoading(false)
    }
    load()
  }, [])

  const handleApprove = async (id) => {
    try {
      await api.put(`/admin/approve-movie/${id}`)
      setMovies(m => m.map(x => x._id === id ? { ...x, status: 'approved' } : x))
      toast.success('Movie approved and published!')
    } catch { toast.error('Failed') }
  }

  const handleReject = async () => {
    if (!rejectTarget) return
    try {
      await api.put(`/admin/reject-movie/${rejectTarget}`, { note: rejectNote })
      setMovies(m => m.map(x => x._id === rejectTarget ? { ...x, status: 'rejected' } : x))
      toast.success('Movie rejected')
      setRejectTarget(null)
      setRejectNote('')
    } catch { toast.error('Failed') }
  }

  const display = (movies.length ? movies : DEMO_SUBMISSIONS).filter(m => m.status === tab)

  const counts = {
    pending: (movies.length ? movies : DEMO_SUBMISSIONS).filter(m => m.status === 'pending').length,
    approved: (movies.length ? movies : DEMO_SUBMISSIONS).filter(m => m.status === 'approved').length,
    rejected: (movies.length ? movies : DEMO_SUBMISSIONS).filter(m => m.status === 'rejected').length,
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-1">Movie Approvals</h1>
        <p className="text-muted text-sm">Review contributor submitted movies</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-surface rounded-xl p-1 border border-white/5 w-fit">
        {[
          { id: 'pending', label: 'Pending', color: 'text-yellow-400' },
          { id: 'approved', label: 'Approved', color: 'text-green-400' },
          { id: 'rejected', label: 'Rejected', color: 'text-red-400' },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.id ? 'bg-surface-2 text-white' : 'text-muted hover:text-white'
            }`}>
            {t.label}
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
              tab === t.id ? 'bg-primary text-white' : 'bg-surface-2 text-muted'
            }`}>
              {counts[t.id]}
            </span>
          </button>
        ))}
      </div>

      {/* Movie Cards */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="card p-5 skeleton h-48" />)}
        </div>
      ) : display.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {display.map((movie, i) => (
            <motion.div key={movie._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }} className="card overflow-hidden">
              <div className="relative h-36 overflow-hidden">
                <img src={movie.poster || `https://picsum.photos/seed/${movie._id}/400/200`}
                  alt={movie.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
                <div className="absolute bottom-2 left-3 right-3">
                  <h3 className="font-bold">{movie.title}</h3>
                  <div className="flex gap-2 text-xs text-muted mt-0.5">
                    <span>{movie.language}</span> <span>•</span> <span>{movie.duration}m</span>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-3 text-xs text-muted">
                  <FiUser className="text-[10px]" />
                  <span>by {movie.uploadedBy?.name}</span>
                  <span className="text-[10px]">•</span>
                  <FiClock className="text-[10px]" />
                  <span>{new Date(movie.createdAt).toLocaleDateString('en-IN')}</span>
                </div>
                <p className="text-xs text-muted line-clamp-2 mb-3">{movie.description}</p>
                <div className="flex flex-wrap gap-1 mb-3">
                  {movie.genre?.map(g => (
                    <span key={g} className="badge bg-surface-2 text-white/60 text-xs">{g}</span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setPreviewMovie(movie)}
                    className="btn-ghost flex-1 flex items-center justify-center gap-1 text-xs py-2 border border-white/10 rounded-lg">
                    <FiEye /> Preview
                  </button>
                  {movie.status === 'pending' && (
                    <>
                      <button onClick={() => handleApprove(movie._id)}
                        className="flex-1 flex items-center justify-center gap-1 text-xs py-2 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-lg border border-green-500/30 transition-all">
                        <FiCheck /> Approve
                      </button>
                      <button onClick={() => setRejectTarget(movie._id)}
                        className="flex-1 flex items-center justify-center gap-1 text-xs py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg border border-red-500/30 transition-all">
                        <FiX /> Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <div className="text-5xl mb-4">
            {tab === 'pending' ? '📥' : tab === 'approved' ? '✅' : '❌'}
          </div>
          <p className="text-muted">No {tab} movies found</p>
        </div>
      )}

      {/* Preview Modal */}
      <AnimatePresence>
        {previewMovie && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && setPreviewMovie(null)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="w-full max-w-lg bg-surface rounded-2xl border border-white/10 overflow-hidden">
              <div className="relative h-48">
                <img src={previewMovie.poster || `https://picsum.photos/seed/${previewMovie._id}/600/300`}
                  alt={previewMovie.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent" />
                <button onClick={() => setPreviewMovie(null)}
                  className="absolute top-3 right-3 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center hover:bg-black/80 transition-all">
                  <FiX />
                </button>
              </div>
              <div className="p-5">
                <h2 className="text-xl font-bold mb-1">{previewMovie.title}</h2>
                <p className="text-sm text-muted mb-3">{previewMovie.description}</p>
                <dl className="grid grid-cols-2 gap-2 text-xs mb-4">
                  {[
                    ['Director', previewMovie.director],
                    ['Language', previewMovie.language],
                    ['Duration', `${previewMovie.duration} min`],
                    ['Release', previewMovie.releaseDate ? new Date(previewMovie.releaseDate).toLocaleDateString('en-IN') : 'TBA'],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-muted">{k}</dt>
                      <dd className="font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
                {previewMovie.status === 'pending' && (
                  <div className="flex gap-3">
                    <button onClick={() => { handleApprove(previewMovie._id); setPreviewMovie(null) }}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-green-500/20 text-green-400 hover:bg-green-500/30 rounded-xl border border-green-500/30 transition-all text-sm">
                      <FiCheck /> Approve
                    </button>
                    <button onClick={() => { setRejectTarget(previewMovie._id); setPreviewMovie(null) }}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-xl border border-red-500/30 transition-all text-sm">
                      <FiX /> Reject
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reject Note Modal */}
      <AnimatePresence>
        {rejectTarget && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="w-full max-w-sm bg-surface rounded-2xl border border-white/10 p-5">
              <h3 className="font-bold mb-3">Reject Movie</h3>
              <p className="text-sm text-muted mb-3">Provide a reason for rejection (will be sent to contributor):</p>
              <textarea value={rejectNote} onChange={e => setRejectNote(e.target.value)}
                className="input resize-none mb-4" rows={3} placeholder="Reason for rejection..." />
              <div className="flex gap-3">
                <button onClick={() => { setRejectTarget(null); setRejectNote('') }} className="btn-secondary flex-1">Cancel</button>
                <button onClick={handleReject} className="flex-1 bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all rounded-lg py-2.5 text-sm font-medium">
                  Reject Movie
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
