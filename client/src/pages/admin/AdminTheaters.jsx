// src/pages/admin/AdminTheaters.jsx
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { FiPlus, FiEdit2, FiTrash2, FiMapPin, FiX } from 'react-icons/fi'

const EMPTY_FORM = { name: '', address: '', city: '', state: '', pincode: '', screens: 3, facilities: [] }
const FACILITIES = ['Parking', 'Food Court', 'Wheelchair Access', 'IMAX', '4DX', 'Dolby Atmos', 'M-Ticket', 'Food & Beverages']

export default function AdminTheaters() {
  const [theaters, setTheaters] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/theaters')
      setTheaters(data)
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const openAdd = () => { setEditItem(null); setForm(EMPTY_FORM); setModalOpen(true) }
  const openEdit = (t) => { setEditItem(t); setForm({ ...EMPTY_FORM, ...t }); setModalOpen(true) }

  const handleDelete = async (id) => {
    if (!confirm('Delete this theater?')) return
    try {
      await api.delete(`/theaters/${id}`)
      toast.success('Theater deleted')
      setTheaters(t => t.filter(x => x._id !== id))
    } catch { toast.error('Failed to delete') }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editItem) {
        const { data } = await api.put(`/theaters/${editItem._id}`, form)
        setTheaters(t => t.map(x => x._id === editItem._id ? data : x))
        toast.success('Theater updated!')
      } else {
        const { data } = await api.post('/theaters', form)
        setTheaters(t => [data, ...t])
        toast.success('Theater added!')
      }
      setModalOpen(false)
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
    setSaving(false)
  }

  const toggleFacility = (f) => {
    setForm(p => ({
      ...p,
      facilities: p.facilities?.includes(f) ? p.facilities.filter(x => x !== f) : [...(p.facilities || []), f]
    }))
  }

  // Demo data
  const displayTheaters = theaters.length ? theaters : [
    { _id: '1', name: 'PVR Cinemas IMAX', address: 'Phoenix Mall, LBS Marg', city: 'Mumbai', screens: 8, facilities: ['IMAX', 'Parking', 'Food & Beverages'] },
    { _id: '2', name: 'INOX Megaplex', address: 'Select Citywalk, Saket', city: 'Delhi', screens: 6, facilities: ['Dolby Atmos', '4DX', 'Wheelchair Access'] },
    { _id: '3', name: 'Cinepolis Gold', address: 'Inorbit Mall, Hitech City', city: 'Hyderabad', screens: 5, facilities: ['Parking', 'M-Ticket'] },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Theaters</h1>
          <p className="text-muted text-sm">{displayTheaters.length} theaters registered</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <FiPlus /> Add Theater
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="card p-5 skeleton h-40" />
        )) : displayTheaters.map((theater, i) => (
          <motion.div key={theater._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                <FiMapPin className="text-primary" />
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(theater)}
                  className="p-1.5 rounded-lg hover:bg-blue-500/20 text-muted hover:text-blue-400 transition-all">
                  <FiEdit2 className="text-sm" />
                </button>
                <button onClick={() => handleDelete(theater._id)}
                  className="p-1.5 rounded-lg hover:bg-red-500/20 text-muted hover:text-red-400 transition-all">
                  <FiTrash2 className="text-sm" />
                </button>
              </div>
            </div>
            <h3 className="font-bold mb-1">{theater.name}</h3>
            <p className="text-sm text-muted mb-1">{theater.address}</p>
            <p className="text-sm text-muted mb-3">{theater.city}, {theater.state}</p>
            <div className="flex items-center justify-between text-xs">
              <span className="badge bg-surface-2 text-white/60">{theater.screens} Screens</span>
              <div className="flex flex-wrap gap-1">
                {theater.facilities?.slice(0, 2).map(f => (
                  <span key={f} className="badge bg-primary/10 text-primary/80">{f}</span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && setModalOpen(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="w-full max-w-xl bg-surface rounded-2xl border border-white/10 overflow-hidden max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between p-5 border-b border-white/10">
                <h2 className="font-bold text-lg">{editItem ? 'Edit Theater' : 'Add Theater'}</h2>
                <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10"><FiX /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
                <div>
                  <label className="label">Theater Name *</label>
                  <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                    className="input" required placeholder="PVR Cinemas IMAX" />
                </div>
                <div>
                  <label className="label">Address *</label>
                  <input value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                    className="input" required placeholder="Mall / Street name" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">City *</label>
                    <input value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                      className="input" required placeholder="Mumbai" />
                  </div>
                  <div>
                    <label className="label">State</label>
                    <input value={form.state} onChange={e => setForm(p => ({ ...p, state: e.target.value }))}
                      className="input" placeholder="Maharashtra" />
                  </div>
                  <div>
                    <label className="label">Pincode</label>
                    <input value={form.pincode} onChange={e => setForm(p => ({ ...p, pincode: e.target.value }))}
                      className="input" placeholder="400001" />
                  </div>
                  <div>
                    <label className="label">Number of Screens</label>
                    <input type="number" min={1} value={form.screens}
                      onChange={e => setForm(p => ({ ...p, screens: e.target.value }))} className="input" />
                  </div>
                </div>
                <div>
                  <label className="label">Facilities</label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {FACILITIES.map(f => (
                      <button key={f} type="button" onClick={() => toggleFacility(f)}
                        className={`badge text-xs cursor-pointer transition-all ${form.facilities?.includes(f) ? 'bg-primary text-white' : 'bg-surface-2 text-white/60'}`}>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={saving} className="btn-primary flex-1">
                    {saving ? 'Saving...' : editItem ? 'Update' : 'Add Theater'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
