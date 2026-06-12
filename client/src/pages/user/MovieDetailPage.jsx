// src/pages/user/MovieDetailPage.jsx
import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { fetchMovieById, clearCurrentMovie } from '../../store/slices/moviesSlice'
import { setSelectedShow } from '../../store/slices/bookingSlice'
import { MovieDetailSkeleton } from '../../components/common/Skeleton'
import { openAuthModal } from '../../store/slices/uiSlice'
import api from '../../services/api'
import toast from 'react-hot-toast'
import {
  FiStar, FiClock, FiCalendar, FiPlay, FiHeart, FiShare2,
  FiChevronRight, FiGlobe, FiUser
} from 'react-icons/fi'

export default function MovieDetailPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { currentMovie: movie, loading } = useSelector(s => s.movies)
  const { isAuthenticated } = useSelector(s => s.auth)
  const [shows, setShows] = useState([])
  const [selectedDate, setSelectedDate] = useState(0)
  const [trailerOpen, setTrailerOpen] = useState(false)
  const [reviews, setReviews] = useState([])
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })

  // Generate next 7 days
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return d
  })

  useEffect(() => {
    dispatch(fetchMovieById(id))
    loadShows()
    return () => dispatch(clearCurrentMovie())
  }, [id])

  const loadShows = async () => {
    try {
      const { data } = await api.get(`/shows?movieId=${id}`)
      setShows(data)
    } catch {}
  }

  const handleBookNow = (show) => {
    if (!isAuthenticated) { dispatch(openAuthModal('login')); return }
    dispatch(setSelectedShow(show))
    navigate(`/shows/${show._id}/seats`)
  }

  const submitReview = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) { dispatch(openAuthModal('login')); return }
    try {
      await api.post(`/movies/${id}/reviews`, reviewForm)
      toast.success('Review submitted!')
      setReviewForm({ rating: 5, comment: '' })
    } catch { toast.error('Failed to submit review') }
  }

  if (loading) return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto"><MovieDetailSkeleton /></div>
    </div>
  )

  if (!movie) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🎬</div>
        <h3 className="text-xl font-bold mb-4">Movie not found</h3>
        <Link to="/movies" className="btn-primary">Browse Movies</Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen">
      {/* Backdrop Hero */}
      <div className="relative h-[70vh] overflow-hidden">
        <img
          src={movie.banner || movie.poster || `https://picsum.photos/seed/${id}/1200/600`}
          alt={movie.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-transparent" />

        <div className="absolute inset-0 flex items-end">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10 w-full">
            <div className="flex flex-col md:flex-row gap-8 items-end md:items-start">
              {/* Poster */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="hidden md:block w-48 flex-shrink-0 rounded-xl overflow-hidden shadow-2xl border border-white/10"
              >
                <img src={movie.poster || `https://picsum.photos/seed/${id}/300/450`} alt={movie.title} className="w-full" />
              </motion.div>

              {/* Info */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <div className="flex flex-wrap gap-2 mb-3">
                  {movie.genre?.map(g => (
                    <span key={g} className="badge bg-primary/20 text-primary text-xs">{g}</span>
                  ))}
                  {movie.status === 'pending' && (
                    <span className="badge bg-yellow-500/20 text-yellow-400 text-xs">Pending Approval</span>
                  )}
                </div>

                <h1 className="font-display text-5xl md:text-7xl tracking-wider text-white mb-2">{movie.title}</h1>

                <div className="flex flex-wrap items-center gap-4 text-sm text-white/70 mb-5">
                  <span className="flex items-center gap-1.5">
                    <FiStar className="text-yellow-400 fill-current" />
                    <span className="text-white font-bold">{movie.rating || 'N/A'}</span>
                  </span>
                  <span className="flex items-center gap-1.5"><FiClock /> {movie.duration} min</span>
                  <span className="flex items-center gap-1.5"><FiCalendar /> {new Date(movie.releaseDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  <span className="flex items-center gap-1.5"><FiGlobe /> {movie.language}</span>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link to={`/movies/${id}/theaters`} className="btn-primary flex items-center gap-2 py-3 px-6 animate-pulse-red">
                    Book Tickets <FiChevronRight />
                  </Link>
                  {movie.trailer && (
                    <button onClick={() => setTrailerOpen(true)} className="btn-secondary flex items-center gap-2 py-3 px-6">
                      <FiPlay /> Watch Trailer
                    </button>
                  )}
                  <button className="btn-ghost p-3 border border-white/10 rounded-lg"><FiHeart /></button>
                  <button className="btn-ghost p-3 border border-white/10 rounded-lg"><FiShare2 /></button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-3 gap-10">
          {/* Main */}
          <div className="lg:col-span-2 space-y-10">
            {/* Synopsis */}
            <section>
              <h2 className="text-xl font-bold mb-4">About the Movie</h2>
              <p className="text-white/70 leading-relaxed text-sm">{movie.description || 'No description available.'}</p>
            </section>

            {/* Cast */}
            {movie.cast?.length > 0 && (
              <section>
                <h2 className="text-xl font-bold mb-4">Cast</h2>
                <div className="flex flex-wrap gap-3">
                  {movie.cast.map((member, i) => (
                    <div key={i} className="flex items-center gap-2 bg-surface-2 rounded-xl px-3 py-2">
                      <div className="w-8 h-8 bg-surface rounded-full flex items-center justify-center">
                        <FiUser className="text-muted text-xs" />
                      </div>
                      <span className="text-sm">{typeof member === 'string' ? member : member.name}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Shows by Date */}
            <section>
              <h2 className="text-xl font-bold mb-4">Show Timings</h2>
              {/* Date tabs */}
              <div className="flex gap-2 mb-5 overflow-x-auto pb-2">
                {dates.map((d, i) => (
                  <button key={i} onClick={() => setSelectedDate(i)}
                    className={`flex-shrink-0 flex flex-col items-center px-4 py-2 rounded-xl border transition-all text-sm
                      ${selectedDate === i ? 'bg-primary border-primary text-white' : 'border-white/10 text-muted hover:border-white/30'}`}
                  >
                    <span className="text-xs">{d.toLocaleDateString('en', { weekday: 'short' })}</span>
                    <span className="font-bold">{d.getDate()}</span>
                    <span className="text-xs">{d.toLocaleDateString('en', { month: 'short' })}</span>
                  </button>
                ))}
              </div>

              {shows.length > 0 ? (
                <div className="space-y-4">
                  {shows.map((show) => (
                    <div key={show._id} className="card p-4">
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div>
                          <h3 className="font-semibold mb-1">{show.theater?.name}</h3>
                          <p className="text-xs text-muted">{show.theater?.address}</p>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          {show.timings?.map((time, i) => (
                            <button key={i} onClick={() => handleBookNow({ ...show, selectedTime: time })}
                              className="px-4 py-2 border border-primary/50 text-primary text-sm rounded-lg hover:bg-primary hover:text-white transition-all font-medium">
                              {time}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-3 mt-3 pt-3 border-t border-white/5 text-xs text-muted">
                        {['Silver', 'Gold', 'Platinum'].map(c => (
                          <span key={c} className="badge bg-surface-2 text-white/50">{c}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="card p-8 text-center">
                  <p className="text-muted">No shows available for the selected date.</p>
                  <Link to={`/movies/${id}/theaters`} className="btn-primary mt-4 inline-block">
                    Check All Theaters
                  </Link>
                </div>
              )}
            </section>

            {/* Reviews */}
            <section>
              <h2 className="text-xl font-bold mb-4">Reviews</h2>
              <form onSubmit={submitReview} className="card p-5 mb-5">
                <p className="text-sm font-medium mb-3">Write a Review</p>
                <div className="flex gap-1 mb-3">
                  {[1,2,3,4,5].map(r => (
                    <button key={r} type="button" onClick={() => setReviewForm(p => ({ ...p, rating: r }))}
                      className={`text-xl transition-colors ${r <= reviewForm.rating ? 'text-yellow-400' : 'text-muted'}`}>
                      ★
                    </button>
                  ))}
                </div>
                <textarea value={reviewForm.comment} onChange={e => setReviewForm(p => ({ ...p, comment: e.target.value }))}
                  placeholder="Share your experience..." rows={3} className="input mb-3 resize-none text-sm" />
                <button type="submit" className="btn-primary text-sm py-2">Submit Review</button>
              </form>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5">
            <div className="card p-5">
              <h3 className="font-bold mb-4 text-sm uppercase tracking-wider text-muted">Movie Info</h3>
              <dl className="space-y-3 text-sm">
                {[
                  { label: 'Director', value: movie.director },
                  { label: 'Duration', value: `${movie.duration} min` },
                  { label: 'Language', value: movie.language },
                  { label: 'Release Date', value: movie.releaseDate ? new Date(movie.releaseDate).toLocaleDateString('en-IN') : 'TBA' },
                  { label: 'Rating', value: movie.rating || 'N/A' },
                  { label: 'Category', value: movie.category },
                ].map(({ label, value }) => value && (
                  <div key={label} className="flex justify-between">
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-medium text-right max-w-[55%]">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="card p-5">
              <h3 className="font-bold mb-3 text-sm uppercase tracking-wider text-muted">User Score</h3>
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-full border-4 border-primary flex items-center justify-center">
                  <span className="text-xl font-bold">{movie.rating || '?'}</span>
                </div>
                <div>
                  <p className="font-semibold">User Score</p>
                  <p className="text-xs text-muted">Based on user ratings</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Trailer Modal */}
      {trailerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setTrailerOpen(false)}>
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
            className="w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}>
            <iframe
              src={movie.trailer?.replace('watch?v=', 'embed/')}
              className="w-full h-full" allowFullScreen title="Trailer"
            />
          </motion.div>
        </div>
      )}
    </div>
  )
}
