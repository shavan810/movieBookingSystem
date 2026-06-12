// src/store/slices/uiSlice.js
import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    authModal: null, // 'login' | 'register' | null
    sidebarOpen: false,
    notifications: [],
  },
  reducers: {
    openAuthModal: (s, a) => { s.authModal = a.payload },
    closeAuthModal: (s) => { s.authModal = null },
    toggleSidebar: (s) => { s.sidebarOpen = !s.sidebarOpen },
    addNotification: (s, a) => { s.notifications.unshift(a.payload) },
    markNotificationRead: (s, a) => {
      const n = s.notifications.find(n => n.id === a.payload)
      if (n) n.read = true
    },
  },
})

export const { openAuthModal, closeAuthModal, toggleSidebar, addNotification, markNotificationRead } = uiSlice.actions
export default uiSlice.reducer
