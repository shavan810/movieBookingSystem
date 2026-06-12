// src/pages/contributor/ContributorSubmit.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { FiUpload, FiFilm, FiArrowLeft, FiCheck } from 'react-icons/fi'

const GENRES = ['Action', 'Comedy', 'Drama', 'Horror', 'Thriller', 'Romance', 'Sci-Fi', 'Animation', 'Documentary', 'Mystery', 'Biography', 'Fantasy']
const LANGUAGES = ['Hindi', 'English', 'Tamil', 'Telugu', 'Malayalam', 'Kannada', 'Marathi', 'Bengali', 'Punjabi']

const STEPS = ['Basic Info', 'Media & Details', 'Cast & Crew', 'Review']

export default function ContributorSubmit() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({
    title: '', description: '', genre: [], language: 'Hindi',
    duration: '', releaseDate: '', category: 'UA',
    poster: '', banner: '', trailer: '',
    director: '', cast: '',
    rating: '',
  })

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }))
  const toggleGenre = (g) => setForm(p => ({
    ...p, genre: p.genre.includes(g) ? p.genre.filter(x => x !== g) : [...p.genre, g]
  }))

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      await api.post('/contributor/movies', {
        ...form,
        cast: form.cast.split(',').map(s => s.trim()).filter(Boolean),
        duration: Number(form.duration),
        rating: form.rating ? Number(form.rating) : undefined,
      })
      setSubmitted(true)
      toast.success('Movie submitted for review!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed')
    }
    setSubmitting(false)
  }

  if (submitted) return (
    <div className="min-h-screen pt-20 flex items-center justify-center px-4">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center max-w-md">
        <div className="w-20 h-20 bg-green-500/20 border-2 border-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <FiCheck className="text-green-400 text-3xl" />
        </div>
        <h1 className="text-2xl font-bold mb-3">Movie Submitted!</h1>
        <p className="text-muted mb-6">
          Your movie <strong className="text-white">"{form.title}"</strong> has been submitted for admin review.
          You'll be notified once it's approved or rejected.
        </p>
        <div className="flex gap-3">
          <button onClick={() => navigate('/contributor/dashboard')} className="btn-primary flex-1">
            Go to Dashboard
          </button>
          <button onClick={() => { setSubmitted(false); setStep(0); setForm({ title: '', description: '', genre: [], language: 'Hindi', duration: '', releaseDate: '', category: 'UA', poster: '', banner: '', trailer: '', director: '', cast: '', rating: '' }) }}
            className="btn-secondary flex-1">
            Submit Another
          </button>
        </div>
      </motion.div>
    </div>
  )

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-muted hover:text-white text-sm mb-6 transition-colors">
          <FiArrowLeft /> Back
        </button>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
            <FiFilm className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Submit a Movie</h1>
            <p className="text-muted text-xs">Contribute to the CineBook community</p>
          </div>
        </div>

        {/* Step Indicators */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
          {STEPS.map((label, i) => (
            <div key={i} className="flex items-center gap-2 flex-shrink-0">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                i < step ? 'bg-green-500 text-white' :
                i === step ? 'bg-primary text-white' :
                'bg-surface-2 text-muted'
              }`}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`text-xs ${i === step ? 'text-white font-medium' : 'text-muted'}`}>{label}</span>
              {i < STEPS.length - 1 && <div className={`w-8 h-0.5 ${i < step ? 'bg-green-500' : 'bg-surface-2'}`} />}
            </div>
          ))}
        </div>

        <div className="card p-6">
          {/* Step 0: Basic Info */}
          {step === 0 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <h2 className="font-semibold mb-2">Basic Information</h2>
              <div>
                <label className="label">Movie Title *</label>
                <input value={form.title} onChange={e => set('title', e.target.value)}
                  className="input" placeholder="Enter movie title" required />
              </div>
              <div>
                <label className="label">Description / Synopsis *</label>
                <textarea value={form.description} onChange={e => set('description', e.target.value)}
                  className="input resize-none" rows={4} placeholder="Describe the movie story..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Language</label>
                  <select value={form.language} onChange={e => set('language', e.target.value)} className="input">
                    {LANGUAGES.map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Duration (min)</label>
                  <input type="number" value={form.duration} onChange={e => set('duration', e.target.value)}
                    className="input" placeholder="120" />
                </div>
                <div>
                  <label className="label">Release Date</label>
                  <input type="date" value={form.releaseDate} onChange={e => set('releaseDate', e.target.value)} className="input" />
                </div>
                <div>
                  <label className="label">Category</label>
                  <select value={form.category} onChange={e => set('category', e.target.value)} className="input">
                    {['U', 'UA', 'A', 'S'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Genre (select all that apply)</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {GENRES.map(g => (
                    <button key={g} type="button" onClick={() => toggleGenre(g)}
                      className={`badge text-xs cursor-pointer transition-all ${form.genre.includes(g) ? 'bg-primary text-white' : 'bg-surface-2 text-white/60 hover:text-white'}`}>
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 1: Media */}
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <h2 className="font-semibold mb-2">Media & Links</h2>
              <div>
                <label className="label">Poster URL *</label>
                <input value={form.poster} onChange={e => set('poster', e.target.value)}
                  className="input" placeholder="https://example.com/poster.jpg" />
                {form.poster && (
                  <div className="mt-2">
                    <img src={form.poster} alt="Poster preview" className="w-24 h-36 object-cover rounded-lg" onError={e => e.target.style.display = 'none'} />
                  </div>
                )}
              </div>
              <div>
                <label className="label">Banner / Backdrop URL</label>
                <input value={form.banner} onChange={e => set('banner', e.target.value)}
                  className="input" placeholder="https://example.com/banner.jpg" />
              </div>
              <div>
                <label className="label">Trailer URL (YouTube)</label>
                <input value={form.trailer} onChange={e => set('trailer', e.target.value)}
                  className="input" placeholder="https://youtube.com/watch?v=..." />
              </div>
              <div>
                <label className="label">Rating (if known)</label>
                <input type="number" step="0.1" min="0" max="10" value={form.rating}
                  onChange={e => set('rating', e.target.value)} className="input" placeholder="8.5" />
              </div>
            </motion.div>
          )}

          {/* Step 2: Cast & Crew */}
          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <h2 className="font-semibold mb-2">Cast & Crew</h2>
              <div>
                <label className="label">Director *</label>
                <input value={form.director} onChange={e => set('director', e.target.value)}
                  className="input" placeholder="Director's name" />
              </div>
              <div>
                <label className="label">Cast Members (comma separated)</label>
                <textarea value={form.cast} onChange={e => set('cast', e.target.value)}
                  className="input resize-none" rows={3}
                  placeholder="Actor 1, Actor 2, Actress 1, ..." />
                <p className="text-xs text-muted mt-1">Separate names with commas</p>
              </div>
            </motion.div>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <h2 className="font-semibold mb-4">Review Submission</h2>
              <div className="flex gap-4">
                {form.poster && (
                  <img src={form.poster} alt="Poster" className="w-24 h-36 object-cover rounded-xl flex-shrink-0" />
                )}
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{form.title || 'Untitled'}</h3>
                  <div className="flex flex-wrap gap-1 mt-1 mb-2">
                    {form.genre.map(g => <span key={g} className="badge bg-primary/20 text-primary text-xs">{g}</span>)}
                  </div>
                  <p className="text-sm text-muted line-clamp-3">{form.description}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ['Language', form.language],
                  ['Duration', form.duration ? `${form.duration} min` : '—'],
                  ['Director', form.director || '—'],
                  ['Category', form.category],
                  ['Release Date', form.releaseDate || 'TBA'],
                  ['Rating', form.rating || 'Not set'],
                ].map(([k, v]) => (
                  <div key={k} className="bg-surface-2 rounded-lg p-3">
                    <p className="text-muted text-xs">{k}</p>
                    <p className="font-medium text-sm">{v}</p>
                  </div>
                ))}
              </div>
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 text-xs text-yellow-400">
                ⚠️ Your submission will be reviewed by our admin team. You'll receive a notification once it's approved or rejected.
              </div>
            </motion.div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 mt-6 pt-4 border-t border-white/10">
            {step > 0 && (
              <button onClick={() => setStep(s => s - 1)} className="btn-secondary flex-1">
                ← Back
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <button onClick={() => { if (!form.title && step === 0) { toast.error('Please enter a title'); return } setStep(s => s + 1) }}
                className="btn-primary flex-1">
                Continue →
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={submitting || !form.title} className="btn-primary flex-1">
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Submitting...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <FiUpload /> Submit Movie
                  </span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
