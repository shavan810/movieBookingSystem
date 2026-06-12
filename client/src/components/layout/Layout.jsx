// src/components/layout/Layout.jsx
import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import AuthModal from '../auth/AuthModal'
import { useSelector } from 'react-redux'

export default function Layout() {
  const { authModal } = useSelector(s => s.ui)

  return (
    <div className="min-h-screen flex flex-col bg-bg">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      {authModal && <AuthModal />}
    </div>
  )
}
