// server/controllers/adminController.js
const User    = require('../models/User')
const Movie   = require('../models/Movie')
const Theater = require('../models/Theater')
const Show    = require('../models/Show')
const Booking = require('../models/Booking')
const Payment = require('../models/Payment')
const sendEmail = require('../utils/sendEmail')

// @desc   Dashboard stats
// @route  GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [totalUsers, totalMovies, totalBookings, activeShows] = await Promise.all([
      User.countDocuments(),
      Movie.countDocuments({ status: 'approved' }),
      Booking.countDocuments({ status: 'confirmed' }),
      Show.countDocuments({ status: 'active' }),
    ])

    const revenueAgg = await Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ])
    const revenue = revenueAgg[0]?.total || 0

    res.json({ totalUsers, totalMovies, totalBookings, activeShows, revenue })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   All bookings (admin)
// @route  GET /api/admin/bookings
exports.getAllBookings = async (req, res) => {
  try {
    const { limit = 50, page = 1 } = req.query
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('movie', 'title')
      .populate('theater', 'name')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))

    const total = await Booking.countDocuments()
    res.json({ bookings, total })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   All users (admin)
// @route  GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 })
    res.json(users)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Delete user (admin)
// @route  DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    if (user.role === 'admin') return res.status(403).json({ message: 'Cannot delete admin' })
    await User.findByIdAndDelete(req.params.id)
    res.json({ message: 'User deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Update user role (admin)
// @route  PUT /api/admin/users/:id/role
exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password')
    if (!user) return res.status(404).json({ message: 'User not found' })
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Get submitted (contributor) movies pending review
// @route  GET /api/admin/submitted-movies
exports.getSubmittedMovies = async (req, res) => {
  try {
    const { status } = req.query
    const query = status ? { status } : {}
    const movies = await Movie.find(query)
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 })
    res.json(movies)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Approve contributor movie
// @route  PUT /api/admin/approve-movie/:id
exports.approveMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', rejectionNote: undefined },
      { new: true }
    ).populate('uploadedBy', 'name email')

    if (!movie) return res.status(404).json({ message: 'Movie not found' })

    // Notify contributor
    if (movie.uploadedBy?.email) {
      try {
        await sendEmail({
          email: movie.uploadedBy.email,
          subject: `✅ Your movie "${movie.title}" has been approved!`,
          html: `<p>Congratulations! Your movie <strong>${movie.title}</strong> has been approved and is now live on CineBook.</p>`,
        })
      } catch {}
    }

    res.json({ message: 'Movie approved', movie })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Reject contributor movie
// @route  PUT /api/admin/reject-movie/:id
exports.rejectMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', rejectionNote: req.body.note },
      { new: true }
    ).populate('uploadedBy', 'name email')

    if (!movie) return res.status(404).json({ message: 'Movie not found' })

    if (movie.uploadedBy?.email) {
      try {
        await sendEmail({
          email: movie.uploadedBy.email,
          subject: `Your movie "${movie.title}" was not approved`,
          html: `<p>Unfortunately, your movie <strong>${movie.title}</strong> was not approved.</p>
                 ${req.body.note ? `<p>Reason: ${req.body.note}</p>` : ''}
                 <p>You may revise and resubmit.</p>`,
        })
      } catch {}
    }

    res.json({ message: 'Movie rejected', movie })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
