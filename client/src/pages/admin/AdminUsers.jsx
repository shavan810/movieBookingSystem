// src/pages/admin/AdminUsers.jsx
import { useEffect, useState } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { FiSearch, FiTrash2, FiShield, FiUser } from 'react-icons/fi'

const DEMO_USERS = [
  { _id: '1', name: 'Rahul Sharma', email: 'rahul@example.com', mobile: '+91 98765 43210', role: 'user', createdAt: '2024-01-15T00:00:00Z', bookingsCount: 12 },
  { _id: '2', name: 'Priya Patel', email: 'priya@example.com', mobile: '+91 87654 32109', role: 'contributor', createdAt: '2024-02-20T00:00:00Z', bookingsCount: 8 },
  { _id: '3', name: 'Admin User', email: 'admin@cinebook.com', mobile: '+91 99999 99999', role: 'admin', createdAt: '2024-01-01T00:00:00Z', bookingsCount: 0 },
  { _id: '4', name: 'Amit Kumar', email: 'amit@example.com', mobile: '+91 76543 21098', role: 'user', createdAt: '2024-03-10T00:00:00Z', bookingsCount: 5 },
  { _id: '5', name: 'Sneha Reddy', email: 'sneha@example.com', mobile: '+91 65432 10987', role: 'contributor', createdAt: '2024-04-05T00:00:00Z', bookingsCount: 18 },
]

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await api.get('/admin/users')
        setUsers(data)
      } catch {}
      setLoading(false)
    }
    load()
  }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this user?')) return
    try {
      await api.delete(`/admin/users/${id}`)
      setUsers(u => u.filter(x => x._id !== id))
      toast.success('User deleted')
    } catch { toast.error('Failed') }
  }

  const handleRoleChange = async (id, role) => {
    try {
      await api.put(`/admin/users/${id}/role`, { role })
      setUsers(u => u.map(x => x._id === id ? { ...x, role } : x))
      toast.success('Role updated')
    } catch { toast.error('Failed') }
  }

  const display = (users.length ? users : DEMO_USERS).filter(u => {
    const q = search.toLowerCase()
    const matchSearch = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
    const matchRole = !roleFilter || u.role === roleFilter
    return matchSearch && matchRole
  })

  const roleColors = {
    admin: 'bg-primary/20 text-primary',
    contributor: 'bg-yellow-500/20 text-yellow-400',
    user: 'bg-blue-500/20 text-blue-400',
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-1">Users</h1>
        <p className="text-muted text-sm">{display.length} registered users</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Users', count: display.filter(u => u.role === 'user').length, icon: <FiUser />, color: 'blue' },
          { label: 'Contributors', count: display.filter(u => u.role === 'contributor').length, icon: '🎬', color: 'yellow' },
          { label: 'Admins', count: display.filter(u => u.role === 'admin').length, icon: <FiShield />, color: 'red' },
        ].map(s => (
          <div key={s.label} className="card p-4 text-center">
            <div className="text-2xl font-bold">{s.count}</div>
            <div className="text-xs text-muted mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search users..." className="input pl-9 py-2.5 text-sm" />
        </div>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="input w-36 py-2.5 text-sm">
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="contributor">Contributor</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-2">
              <tr className="text-left text-xs text-muted">
                {['User', 'Email', 'Mobile', 'Role', 'Joined', 'Bookings', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}><td colSpan={7} className="px-4 py-3"><div className="skeleton h-8 rounded" /></td></tr>
              )) : display.map(user => (
                <tr key={user._id} className="hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-xs font-bold text-primary">
                        {user.name?.[0]?.toUpperCase()}
                      </div>
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted text-xs">{user.email}</td>
                  <td className="px-4 py-3 text-muted text-xs">{user.mobile}</td>
                  <td className="px-4 py-3">
                    <select value={user.role}
                      onChange={e => handleRoleChange(user._id, e.target.value)}
                      className={`badge text-xs cursor-pointer border-0 bg-transparent outline-none ${roleColors[user.role]}`}
                    >
                      <option value="user">user</option>
                      <option value="contributor">contributor</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {new Date(user.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-4 py-3 text-center text-xs">{user.bookingsCount || 0}</td>
                  <td className="px-4 py-3">
                    {user.role !== 'admin' && (
                      <button onClick={() => handleDelete(user._id)}
                        className="p-1.5 rounded-lg hover:bg-red-500/20 text-muted hover:text-red-400 transition-all">
                        <FiTrash2 className="text-sm" />
                      </button>
                    )}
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
