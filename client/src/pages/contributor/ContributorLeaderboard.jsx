// src/pages/contributor/ContributorLeaderboard.jsx
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import api from '../../services/api'
import { FiTrendingUp, FiFilm, FiEye, FiStar } from 'react-icons/fi'
import { Link } from 'react-router-dom'

const DEMO_CONTRIBUTORS = [
  { _id: '1', name: 'Arjun Mehta', moviesCount: 24, totalViews: 98400, avgRating: 8.4, badge: '🥇' },
  { _id: '2', name: 'Priya Sharma', moviesCount: 18, totalViews: 72300, avgRating: 8.1, badge: '🥈' },
  { _id: '3', name: 'Ravi Teja', moviesCount: 15, totalViews: 61200, avgRating: 7.9, badge: '🥉' },
  { _id: '4', name: 'Sneha Reddy', moviesCount: 12, totalViews: 48000, avgRating: 8.0, badge: '4' },
  { _id: '5', name: 'Vikram Das', moviesCount: 10, totalViews: 39500, avgRating: 7.7, badge: '5' },
  { _id: '6', name: 'Meera Krishnan', moviesCount: 9, totalViews: 34000, avgRating: 7.6, badge: '6' },
  { _id: '7', name: 'Rahul Kumar', moviesCount: 8, totalViews: 28000, avgRating: 7.4, badge: '7' },
  { _id: '8', name: 'Ananya Patel', moviesCount: 7, totalViews: 22000, avgRating: 7.8, badge: '8' },
]

export default function ContributorLeaderboard() {
  const [contributors, setContributors] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('movies')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await api.get('/contributors/leaderboard')
        setContributors(data)
      } catch {}
      setLoading(false)
    }
    load()
  }, [])

  const display = contributors.length ? contributors : DEMO_CONTRIBUTORS
  const sorted = [...display].sort((a, b) => {
    if (sortBy === 'movies') return b.moviesCount - a.moviesCount
    if (sortBy === 'views') return b.totalViews - a.totalViews
    if (sortBy === 'rating') return b.avgRating - a.avgRating
    return 0
  })

  const top3 = sorted.slice(0, 3)
  const rest = sorted.slice(3)

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 badge bg-primary/20 text-primary border border-primary/30 mb-3">
              <FiTrendingUp /> Leaderboard
            </div>
            <h1 className="text-4xl font-display tracking-wide mb-2">Top Contributors</h1>
            <p className="text-muted">Community members who make CineBook better</p>
          </motion.div>
        </div>

        {/* Sort */}
        <div className="flex justify-center gap-2 mb-8">
          {[
            { id: 'movies', label: '🎬 Movies', icon: <FiFilm /> },
            { id: 'views', label: '👁 Views', icon: <FiEye /> },
            { id: 'rating', label: '⭐ Rating', icon: <FiStar /> },
          ].map(s => (
            <button key={s.id} onClick={() => setSortBy(s.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                sortBy === s.id ? 'bg-primary text-white' : 'bg-surface text-muted hover:text-white border border-white/10'
              }`}>
              {s.label}
            </button>
          ))}
        </div>

        {/* Podium - Top 3 */}
        <div className="flex items-end justify-center gap-4 mb-10">
          {[1, 0, 2].map(idx => {
            const c = top3[idx]
            if (!c) return null
            const heights = ['h-36', 'h-44', 'h-28']
            const podiumH = heights[idx]
            const rank = idx === 0 ? 2 : idx === 1 ? 1 : 3
            const sizes = ['w-20', 'w-24', 'w-18']
            return (
              <motion.div key={c._id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex flex-col items-center gap-2">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                  rank === 1 ? 'bg-yellow-400 text-yellow-900' :
                  rank === 2 ? 'bg-slate-400 text-slate-900' : 'bg-amber-600 text-amber-100'
                }`}>
                  {c.name[0].toUpperCase()}
                </div>
                <p className="text-xs font-semibold text-center">{c.name.split(' ')[0]}</p>
                <p className="text-xs text-muted">{c.moviesCount} movies</p>
                <div className={`${podiumH} w-24 rounded-t-xl flex items-start justify-center pt-3 ${
                  rank === 1 ? 'bg-gradient-to-b from-yellow-500/40 to-yellow-500/10 border-t-2 border-yellow-500/60' :
                  rank === 2 ? 'bg-gradient-to-b from-slate-400/30 to-slate-400/5 border-t-2 border-slate-400/40' :
                  'bg-gradient-to-b from-amber-600/30 to-amber-600/5 border-t-2 border-amber-600/40'
                }`}>
                  <span className="text-2xl">{rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}</span>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Full Table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-2">
                <tr className="text-left text-xs text-muted">
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Contributor</th>
                  <th className="px-4 py-3">Movies</th>
                  <th className="px-4 py-3">Total Views</th>
                  <th className="px-4 py-3">Avg Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading ? Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}><td colSpan={5} className="px-4 py-3"><div className="skeleton h-8 rounded" /></td></tr>
                )) : sorted.map((c, i) => (
                  <motion.tr key={c._id} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className={`hover:bg-white/2 transition-colors ${i < 3 ? 'bg-primary/3' : ''}`}>
                    <td className="px-4 py-3">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold inline-flex ${
                        i === 0 ? 'bg-yellow-500/20 text-yellow-400' :
                        i === 1 ? 'bg-slate-400/20 text-slate-400' :
                        i === 2 ? 'bg-amber-600/20 text-amber-500' :
                        'bg-surface-2 text-muted'
                      }`}>
                        {i < 3 ? ['🥇','🥈','🥉'][i] : i + 1}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-xs font-bold text-primary">
                          {c.name[0]}
                        </div>
                        <span className="font-medium">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1"><FiFilm className="text-xs text-primary" /> {c.moviesCount}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1"><FiEye className="text-xs text-blue-400" /> {c.totalViews?.toLocaleString('en-IN')}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-1"><FiStar className="text-xs text-yellow-400 fill-current" /> {c.avgRating?.toFixed(1)}</span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="text-center mt-8">
          <p className="text-muted text-sm mb-3">Want to be on this list?</p>
          <Link to="/contributor/submit" className="btn-primary">Start Contributing</Link>
        </div>
      </div>
    </div>
  )
}
