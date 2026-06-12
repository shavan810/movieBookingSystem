// src/pages/user/ForgotPasswordPage.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { FiMail, FiArrowLeft, FiCheck } from 'react-icons/fi'
import { MdLocalMovies } from 'react-icons/md'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/auth/forgotpassword', { email })
      setSent(true)
      toast.success('Reset link sent to your email!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-hero-gradient">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="card p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
              {sent ? <FiCheck className="text-2xl" /> : <MdLocalMovies className="text-3xl" />}
            </div>
            <h1 className="text-2xl font-bold">{sent ? 'Email Sent!' : 'Forgot Password'}</h1>
            <p className="text-muted text-sm mt-1">
              {sent ? `We've sent a reset link to ${email}` : 'Enter your email to reset your password'}
            </p>
          </div>

          {!sent ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com" className="input pl-10" required />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          ) : (
            <div className="text-center space-y-4">
              <p className="text-sm text-muted">Check your spam folder if you don't see the email.</p>
              <button onClick={() => setSent(false)} className="btn-secondary w-full py-3 text-sm">
                Resend Email
              </button>
            </div>
          )}

          <p className="text-center mt-5">
            <Link to="/login" className="flex items-center justify-center gap-1.5 text-sm text-muted hover:text-white transition-colors">
              <FiArrowLeft className="text-xs" /> Back to Login
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
