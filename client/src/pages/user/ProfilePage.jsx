// src/pages/user/ProfilePage.jsx
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { updateUser } from '../../store/slices/authSlice'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { FiUser, FiMail, FiPhone, FiEdit2, FiSave, FiCamera, FiShield, FiLock } from 'react-icons/fi'

export default function ProfilePage() {
  const { user } = useSelector(s => s.auth)
  const dispatch = useDispatch()
  const [editing, setEditing] = useState(false)
  const [tab, setTab] = useState('profile')
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', mobile: user?.mobile || '' })
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' })
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      const { data } = await api.put('/auth/profile', form)
      dispatch(updateUser(data))
      toast.success('Profile updated!')
      setEditing(false)
    } catch { toast.error('Failed to update profile') }
    setSaving(false)
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passwords.newPass !== passwords.confirm) { toast.error('Passwords do not match'); return }
    try {
      await api.put('/auth/change-password', { currentPassword: passwords.current, newPassword: passwords.newPass })
      toast.success('Password changed!')
      setPasswords({ current: '', newPass: '', confirm: '' })
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const tabs = [
    { id: 'profile', label: 'Profile', icon: <FiUser /> },
    { id: 'security', label: 'Security', icon: <FiShield /> },
  ]

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-8">My Account</h1>

        {/* Avatar Banner */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="card p-6 mb-6 flex items-center gap-5 bg-gradient-to-r from-primary/10 to-transparent">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-3xl font-bold shadow-lg">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <button className="absolute bottom-0 right-0 w-7 h-7 bg-surface border border-white/20 rounded-full flex items-center justify-center hover:bg-surface-2 transition-all">
              <FiCamera className="text-xs" />
            </button>
          </div>
          <div>
            <h2 className="text-xl font-bold">{user?.name}</h2>
            <p className="text-muted text-sm">{user?.email}</p>
            <span className={`badge mt-1 text-xs ${
              user?.role === 'admin' ? 'bg-primary/20 text-primary' :
              user?.role === 'contributor' ? 'bg-yellow-500/20 text-yellow-400' :
              'bg-blue-500/20 text-blue-400'
            }`}>
              {user?.role === 'admin' ? '🔑 Admin' : user?.role === 'contributor' ? '🎬 Contributor' : '🎟 Member'}
            </span>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-surface rounded-xl p-1 border border-white/5">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                tab === t.id ? 'bg-primary text-white' : 'text-muted hover:text-white'
              }`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {tab === 'profile' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-6 space-y-5">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Personal Information</h3>
              <button onClick={() => editing ? handleSave() : setEditing(true)} disabled={saving}
                className={`flex items-center gap-2 text-sm ${editing ? 'btn-primary py-2 px-4' : 'btn-ghost'}`}>
                {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : editing ? <FiSave /> : <FiEdit2 />}
                {editing ? 'Save' : 'Edit'}
              </button>
            </div>

            {[
              { label: 'Full Name', icon: <FiUser />, key: 'name', type: 'text' },
              { label: 'Email Address', icon: <FiMail />, key: 'email', type: 'email' },
              { label: 'Mobile Number', icon: <FiPhone />, key: 'mobile', type: 'tel' },
            ].map(field => (
              <div key={field.key}>
                <label className="label">{field.label}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted">{field.icon}</span>
                  <input
                    type={field.type}
                    value={form[field.key]}
                    onChange={e => setForm(p => ({ ...p, [field.key]: e.target.value }))}
                    disabled={!editing}
                    className={`input pl-10 ${!editing ? 'opacity-60 cursor-not-allowed' : ''}`}
                  />
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {tab === 'security' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-6">
            <h3 className="font-semibold mb-5 flex items-center gap-2"><FiLock /> Change Password</h3>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              {[
                { label: 'Current Password', key: 'current' },
                { label: 'New Password', key: 'newPass' },
                { label: 'Confirm New Password', key: 'confirm' },
              ].map(f => (
                <div key={f.key}>
                  <label className="label">{f.label}</label>
                  <input type="password" value={passwords[f.key]}
                    onChange={e => setPasswords(p => ({ ...p, [f.key]: e.target.value }))}
                    className="input" required />
                </div>
              ))}
              <button type="submit" className="btn-primary w-full py-3">Update Password</button>
            </form>
          </motion.div>
        )}
      </div>
    </div>
  )
}
