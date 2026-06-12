// src/components/auth/AuthModal.jsx
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { loginUser, registerUser, clearError } from '../../store/slices/authSlice'
import { closeAuthModal, openAuthModal } from '../../store/slices/uiSlice'
import { FiX, FiMail, FiLock, FiUser, FiPhone, FiEye, FiEyeOff } from 'react-icons/fi'
import { MdLocalMovies } from 'react-icons/md'
import toast from 'react-hot-toast'

export default function AuthModal() {
  const { authModal } = useSelector(s => s.ui)
  const { loading, error } = useSelector(s => s.auth)
  const dispatch = useDispatch()
  const [showPass, setShowPass] = useState(false)

  const [form, setForm] = useState({ name: '', email: '', mobile: '', password: '' })

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    dispatch(clearError())
    const action = authModal === 'login'
      ? loginUser({ email: form.email, password: form.password })
      : registerUser(form)
    const result = await dispatch(action)
    if (result.meta.requestStatus === 'fulfilled') {
      toast.success(authModal === 'login' ? 'Welcome back!' : 'Account created!')
      dispatch(closeAuthModal())
    }
  }

  const isLogin = authModal === 'login'

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
        onClick={(e) => e.target === e.currentTarget && dispatch(closeAuthModal())}
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-md bg-surface rounded-2xl overflow-hidden shadow-2xl border border-white/10"
        >
          {/* Header */}
          <div className="relative bg-gradient-to-br from-primary/20 to-transparent p-6 pb-4">
            <button
              onClick={() => dispatch(closeAuthModal())}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-all"
            >
              <FiX />
            </button>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <MdLocalMovies className="text-xl" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                <p className="text-sm text-muted">{isLogin ? 'Sign in to continue' : 'Join CineBook today'}</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 pt-4 space-y-4">
            {error && (
              <div className="bg-primary/10 border border-primary/30 text-primary text-sm p-3 rounded-lg">
                {error}
              </div>
            )}

            {!isLogin && (
              <div>
                <label className="label">Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input name="name" type="text" value={form.name} onChange={handleChange} required
                    placeholder="John Doe" className="input pl-10" />
                </div>
              </div>
            )}

            <div>
              <label className="label">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input name="email" type="email" value={form.email} onChange={handleChange} required
                  placeholder="you@example.com" className="input pl-10" />
              </div>
            </div>

            {!isLogin && (
              <div>
                <label className="label">Mobile Number</label>
                <div className="relative">
                  <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input name="mobile" type="tel" value={form.mobile} onChange={handleChange} required
                    placeholder="+91 98765 43210" className="input pl-10" />
                </div>
              </div>
            )}

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                <input name="password" type={showPass ? 'text' : 'password'} value={form.password}
                  onChange={handleChange} required placeholder="••••••••" className="input pl-10 pr-10" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white transition-colors">
                  {showPass ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            {isLogin && (
              <div className="text-right">
                <button type="button" onClick={() => dispatch(closeAuthModal())}
                  className="text-xs text-primary hover:underline">
                  Forgot password?
                </button>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {isLogin ? 'Signing in...' : 'Creating account...'}
                </span>
              ) : (isLogin ? 'Sign In' : 'Create Account')}
            </button>

            <p className="text-center text-sm text-muted">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <button
                type="button"
                onClick={() => dispatch(openAuthModal(isLogin ? 'register' : 'login'))}
                className="text-primary hover:underline font-medium"
              >
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
