// src/App.jsx — Main app with all routes
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Layout from './components/layout/Layout'
import AdminLayout from './components/layout/AdminLayout'

// User Pages
import HomePage from './pages/user/HomePage'
import MoviesPage from './pages/user/MoviesPage'
import MovieDetailPage from './pages/user/MovieDetailPage'
import TheaterSelectionPage from './pages/user/TheaterSelectionPage'
import SeatSelectionPage from './pages/user/SeatSelectionPage'
import PaymentPage from './pages/user/PaymentPage'
import BookingConfirmationPage from './pages/user/BookingConfirmationPage'
import ProfilePage from './pages/user/ProfilePage'
import BookingHistoryPage from './pages/user/BookingHistoryPage'
import LoginPage from './pages/user/LoginPage'
import RegisterPage from './pages/user/RegisterPage'
import ForgotPasswordPage from './pages/user/ForgotPasswordPage'
import WishlistPage from './pages/user/WishlistPage'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminMovies from './pages/admin/AdminMovies'
import AdminTheaters from './pages/admin/AdminTheaters'
import AdminShows from './pages/admin/AdminShows'
import AdminBookings from './pages/admin/AdminBookings'
import AdminUsers from './pages/admin/AdminUsers'
import AdminMovieApprovals from './pages/admin/AdminMovieApprovals'

// Contributor Pages
import ContributorDashboard from './pages/contributor/ContributorDashboard'
import ContributorSubmit from './pages/contributor/ContributorSubmit'
import ContributorLeaderboard from './pages/contributor/ContributorLeaderboard'

const ProtectedRoute = ({ children, adminOnly = false, contributorAllowed = false }) => {
  const { isAuthenticated, user } = useSelector(s => s.auth)
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (adminOnly && user?.role !== 'admin') return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* User routes */}
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="movies" element={<MoviesPage />} />
          <Route path="movies/:id" element={<MovieDetailPage />} />
          <Route path="movies/:id/theaters" element={<TheaterSelectionPage />} />
          <Route path="shows/:showId/seats" element={<SeatSelectionPage />} />
          <Route path="payment" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
          <Route path="booking/:bookingId" element={<ProtectedRoute><BookingConfirmationPage /></ProtectedRoute>} />
          <Route path="profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="bookings" element={<ProtectedRoute><BookingHistoryPage /></ProtectedRoute>} />
          <Route path="wishlist" element={<ProtectedRoute><WishlistPage /></ProtectedRoute>} />
          <Route path="contributors/leaderboard" element={<ContributorLeaderboard />} />
        </Route>

        {/* Contributor routes */}
        <Route path="/contributor" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="dashboard" element={<ContributorDashboard />} />
          <Route path="submit" element={<ContributorSubmit />} />
        </Route>

        {/* Admin routes */}
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="movies" element={<AdminMovies />} />
          <Route path="theaters" element={<AdminTheaters />} />
          <Route path="shows" element={<AdminShows />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="approvals" element={<AdminMovieApprovals />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
