// src/components/layout/Navbar.jsx
import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { motion, AnimatePresence } from 'framer-motion'
import { logout } from '../../store/slices/authSlice'
import { openAuthModal } from '../../store/slices/uiSlice'
import {
  FiSearch, FiMenu, FiX, FiUser, FiLogOut, FiBookmark,
  FiList, FiSettings, FiFilm, FiChevronDown, FiBell
} from 'react-icons/fi'
import { MdLocalMovies } from 'react-icons/md'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const { isAuthenticated, user } = useSelector(s => s.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setUserMenuOpen(false)
  }, [location.pathname])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/movies?search=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  const handleLogout = () => {
    dispatch(logout())
    navigate('/')
  }

  const navLinks = [
    { to: '/movies', label: 'Movies' },
    { to: '/movies?tab=upcoming', label: 'Upcoming' },
    { to: '/contributors/leaderboard', label: 'Contributors' },
  ]

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass shadow-xl' : 'bg-transparent'
      }`}
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
              <MdLocalMovies className="text-white text-xl" />
            </div>
            <span className="font-display text-2xl tracking-widest text-white">CINEBOOK</span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  location.pathname === link.to.split('?')[0]
                    ? 'text-primary bg-primary/10'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <AnimatePresence>
              {searchOpen ? (
                <motion.form
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 240, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  onSubmit={handleSearch}
                  className="overflow-hidden"
                >
                  <input
                    autoFocus
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search movies, actors..."
                    className="input py-2 text-sm"
                    onBlur={() => !searchQuery && setSearchOpen(false)}
                  />
                </motion.form>
              ) : null}
            </AnimatePresence>

            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="btn-ghost p-2 rounded-lg"
            >
              <FiSearch className="text-lg" />
            </button>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 transition-all"
                >
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-sm font-bold">
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden md:block text-sm text-white/80">{user?.name?.split(' ')[0]}</span>
                  <FiChevronDown className={`text-white/60 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      className="absolute right-0 top-full mt-2 w-52 glass rounded-xl shadow-2xl overflow-hidden z-50"
                    >
                      <div className="p-3 border-b border-white/10">
                        <p className="text-sm font-semibold">{user?.name}</p>
                        <p className="text-xs text-muted">{user?.email}</p>
                        {user?.role === 'contributor' && (
                          <span className="badge bg-accent/20 text-accent mt-1">Contributor</span>
                        )}
                        {user?.role === 'admin' && (
                          <span className="badge bg-primary/20 text-primary mt-1">Admin</span>
                        )}
                      </div>
                      <div className="p-2">
                        <MenuItem to="/profile" icon={<FiUser />} label="Profile" />
                        <MenuItem to="/bookings" icon={<FiList />} label="My Bookings" />
                        <MenuItem to="/wishlist" icon={<FiBookmark />} label="Wishlist" />
                        {(user?.role === 'contributor' || user?.role === 'admin') && (
                          <MenuItem to="/contributor/dashboard" icon={<FiFilm />} label="Contributor Panel" />
                        )}
                        {user?.role === 'admin' && (
                          <MenuItem to="/admin" icon={<FiSettings />} label="Admin Panel" />
                        )}
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:bg-primary/10 rounded-lg transition-all"
                        >
                          <FiLogOut /> Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <button onClick={() => dispatch(openAuthModal('login'))} className="btn-ghost text-sm">
                  Login
                </button>
                <button onClick={() => dispatch(openAuthModal('register'))} className="btn-primary text-sm py-2">
                  Sign Up
                </button>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden btn-ghost p-2"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-t border-white/10"
          >
            <div className="px-4 py-4 space-y-2">
              {navLinks.map(link => (
                <Link key={link.to} to={link.to} className="block px-4 py-3 rounded-lg text-white/80 hover:text-white hover:bg-white/5 transition-all">
                  {link.label}
                </Link>
              ))}
              {!isAuthenticated && (
                <div className="pt-2 flex gap-2">
                  <button onClick={() => dispatch(openAuthModal('login'))} className="btn-secondary flex-1 text-sm py-2.5">Login</button>
                  <button onClick={() => dispatch(openAuthModal('register'))} className="btn-primary flex-1 text-sm py-2.5">Sign Up</button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}

function MenuItem({ to, icon, label }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 px-3 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-all"
    >
      {icon} {label}
    </Link>
  )
}
