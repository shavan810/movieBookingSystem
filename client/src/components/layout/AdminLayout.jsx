// src/components/layout/AdminLayout.jsx
import { useState } from 'react'
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../store/slices/authSlice'
import {
  FiHome, FiFilm, FiMapPin, FiCalendar, FiShoppingBag,
  FiUsers, FiCheck, FiMenu, FiX, FiLogOut, FiBarChart2
} from 'react-icons/fi'
import { MdLocalMovies } from 'react-icons/md'

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: <FiHome /> },
  { to: '/admin/movies', label: 'Movies', icon: <FiFilm /> },
  { to: '/admin/theaters', label: 'Theaters', icon: <FiMapPin /> },
  { to: '/admin/shows', label: 'Shows', icon: <FiCalendar /> },
  { to: '/admin/bookings', label: 'Bookings', icon: <FiShoppingBag /> },
  { to: '/admin/users', label: 'Users', icon: <FiUsers /> },
  { to: '/admin/approvals', label: 'Approvals', icon: <FiCheck /> },
]

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const { user } = useSelector(s => s.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => { dispatch(logout()); navigate('/') }

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      {/* Sidebar */}
      <aside className={`${collapsed ? 'w-16' : 'w-64'} flex-shrink-0 bg-surface border-r border-white/5 flex flex-col transition-all duration-300`}>
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <MdLocalMovies className="text-white" />
              </div>
              <span className="font-display text-lg tracking-widest">ADMIN</span>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="p-2 rounded-lg hover:bg-white/5 text-muted hover:text-white transition-all">
            {collapsed ? <FiMenu /> : <FiX />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map(item => {
            const active = location.pathname === item.to
            return (
              <Link
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                  ${active ? 'bg-primary text-white' : 'text-white/60 hover:text-white hover:bg-white/5'}`}
              >
                <span className="text-base flex-shrink-0">{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        <div className="p-3 border-t border-white/5">
          {!collapsed && (
            <div className="flex items-center gap-3 px-3 py-2 mb-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-xs font-bold">
                {user?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-semibold">{user?.name}</p>
                <p className="text-xs text-muted">Administrator</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-primary/10 transition-all"
          >
            <FiLogOut className="flex-shrink-0" />
            {!collapsed && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
