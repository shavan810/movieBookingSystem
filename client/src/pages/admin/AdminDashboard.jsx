// src/pages/admin/AdminDashboard.jsx
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import api from '../../services/api'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts'
import { FiUsers, FiFilm, FiShoppingBag, FiDollarSign, FiTrendingUp, FiActivity } from 'react-icons/fi'

const DEMO_STATS = {
  totalUsers: 12840, totalMovies: 248, totalBookings: 5621,
  revenue: 2845000, activeShows: 94,
}

const DEMO_DAILY = Array.from({ length: 14 }, (_, i) => ({
  date: new Date(Date.now() - (13 - i) * 86400000).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
  bookings: Math.floor(Math.random() * 300 + 100),
  revenue: Math.floor(Math.random() * 80000 + 20000),
}))

const DEMO_MONTHLY = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m => ({
  month: m,
  revenue: Math.floor(Math.random() * 500000 + 100000),
  bookings: Math.floor(Math.random() * 2000 + 500),
}))

export default function AdminDashboard() {
  const [stats, setStats] = useState(DEMO_STATS)
  const [daily, setDaily] = useState(DEMO_DAILY)
  const [monthly, setMonthly] = useState(DEMO_MONTHLY)
  const [recentBookings, setRecentBookings] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, bookingsRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/bookings?limit=5'),
        ])
        setStats(statsRes.data)
        setRecentBookings(bookingsRes.data?.bookings || [])
        if (statsRes.data.dailyData) setDaily(statsRes.data.dailyData)
        if (statsRes.data.monthlyData) setMonthly(statsRes.data.monthlyData)
      } catch {}
    }
    load()
  }, [])

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers?.toLocaleString('en-IN'), icon: <FiUsers />, color: 'blue', change: '+12%' },
    { label: 'Total Movies', value: stats.totalMovies, icon: <FiFilm />, color: 'purple', change: '+5' },
    { label: 'Total Bookings', value: stats.totalBookings?.toLocaleString('en-IN'), icon: <FiShoppingBag />, color: 'green', change: '+8%' },
    { label: 'Revenue', value: `₹${(stats.revenue / 100000).toFixed(1)}L`, icon: <FiDollarSign />, color: 'red', change: '+15%' },
    { label: 'Active Shows', value: stats.activeShows, icon: <FiActivity />, color: 'yellow', change: '+3' },
  ]

  const colorMap = {
    blue: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    green: 'bg-green-500/20 text-green-400 border-green-500/30',
    red: 'bg-primary/20 text-primary border-primary/30',
    yellow: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="glass rounded-lg px-3 py-2 text-xs">
        <p className="font-semibold mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>
            {p.name}: {p.name === 'revenue' ? `₹${p.value.toLocaleString('en-IN')}` : p.value}
          </p>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
        <p className="text-muted text-sm">Welcome back! Here's what's happening.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card, i) => (
          <motion.div key={card.label}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="card p-5"
          >
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-3 ${colorMap[card.color]}`}>
              {card.icon}
            </div>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-xs text-muted mt-0.5">{card.label}</p>
            <p className="text-xs text-green-400 mt-1 flex items-center gap-1">
              <FiTrendingUp className="text-[10px]" /> {card.change} this month
            </p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Daily Bookings */}
        <div className="card p-5">
          <h3 className="font-semibold mb-4">Daily Bookings (Last 14 Days)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={daily}>
              <defs>
                <linearGradient id="bookingGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="bookings" stroke="#EF4444" fill="url(#bookingGrad)" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Revenue */}
        <div className="card p-5">
          <h3 className="font-semibold mb-4">Monthly Revenue (2024)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthly} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false}
                tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weekly Revenue Trend */}
      <div className="card p-5">
        <h3 className="font-semibold mb-4">Bookings vs Revenue Trend</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={daily.slice(-7)}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="date" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" tick={{ fill: '#64748B', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Line yAxisId="left" type="monotone" dataKey="bookings" stroke="#EF4444" strokeWidth={2} dot={{ r: 4, fill: '#EF4444' }} />
            <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#F59E0B" strokeWidth={2} dot={{ r: 4, fill: '#F59E0B' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Bookings */}
      <div className="card p-5">
        <h3 className="font-semibold mb-4">Recent Bookings</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted border-b border-white/10">
                <th className="pb-3 pr-4">Booking ID</th>
                <th className="pb-3 pr-4">User</th>
                <th className="pb-3 pr-4">Movie</th>
                <th className="pb-3 pr-4">Amount</th>
                <th className="pb-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {(recentBookings.length ? recentBookings : [
                { _id: '1', bookingId: 'CB4F2A', user: { name: 'Rahul Sharma' }, movie: { title: 'Interstellar' }, totalAmount: 710, status: 'confirmed' },
                { _id: '2', bookingId: 'CB8D3K', user: { name: 'Priya Patel' }, movie: { title: 'Stree 2' }, totalAmount: 1050, status: 'confirmed' },
                { _id: '3', bookingId: 'CB1T9R', user: { name: 'Amit Kumar' }, movie: { title: 'Kalki' }, totalAmount: 400, status: 'cancelled' },
                { _id: '4', bookingId: 'CB7M2P', user: { name: 'Sneha Reddy' }, movie: { title: 'Animal' }, totalAmount: 580, status: 'confirmed' },
                { _id: '5', bookingId: 'CB5N8Q', user: { name: 'Vikram Das' }, movie: { title: 'Jawan' }, totalAmount: 850, status: 'confirmed' },
              ]).map(b => (
                <tr key={b._id} className="py-3">
                  <td className="py-3 pr-4 font-mono text-primary text-xs">{b.bookingId}</td>
                  <td className="py-3 pr-4">{b.user?.name}</td>
                  <td className="py-3 pr-4">{b.movie?.title}</td>
                  <td className="py-3 pr-4 font-semibold">₹{b.totalAmount?.toLocaleString('en-IN')}</td>
                  <td className="py-3">
                    <span className={`badge text-xs ${b.status === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
