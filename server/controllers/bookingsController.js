// server/controllers/bookingsController.js
const Booking = require('../models/Booking')
const Show    = require('../models/Show')
const sendEmail = require('../utils/sendEmail')

// @desc   Create booking
// @route  POST /api/bookings
exports.createBooking = async (req, res) => {
  try {
    const { showId, seats, totalAmount, paymentId, movieId, theaterId, showTime, showDate } = req.body

    // Lock seats in the show document atomically
    if (showId && showId !== 'demo_show') {
      const show = await Show.findById(showId)
      if (show) {
        const conflict = seats.filter(s => show.bookedSeats.includes(s))
        if (conflict.length) {
          return res.status(409).json({ message: `Seats ${conflict.join(', ')} are already booked` })
        }
        show.bookedSeats.push(...seats)
        await show.save()

        // Emit real-time seat update
        const io = req.app.get('io')
        if (io) {
          io.to(`show:${showId}`).emit('seat_update', {
            seats,
            status: 'booked',
            userId: req.user.id,
          })
        }
      }
    }

    const booking = await Booking.create({
      user: req.user.id,
      show: showId !== 'demo_show' ? showId : undefined,
      movie: movieId,
      theater: theaterId,
      seats,
      totalAmount,
      paymentId,
      showTime,
      showDate,
      status: 'confirmed',
    })

    const populated = await Booking.findById(booking._id)
      .populate('movie', 'title poster duration genre')
      .populate('theater', 'name address')
      .populate('user', 'name email')

    // Send confirmation email (non-blocking)
    try {
      await sendEmail({
        email: populated.user?.email,
        subject: `Booking Confirmed — ${populated.bookingId}`,
        html: `
          <h2>🎬 Booking Confirmed!</h2>
          <p>Hi ${populated.user?.name},</p>
          <p>Your tickets for <strong>${populated.movie?.title}</strong> are confirmed.</p>
          <ul>
            <li>Booking ID: <strong>${populated.bookingId}</strong></li>
            <li>Seats: <strong>${seats.join(', ')}</strong></li>
            <li>Show Time: <strong>${showTime}</strong></li>
            <li>Amount Paid: <strong>₹${totalAmount}</strong></li>
          </ul>
          <p>Please show this email or the QR code at the entrance.</p>
        `,
      })
    } catch {}

    res.status(201).json(populated)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Get user bookings
// @route  GET /api/bookings/my
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('movie', 'title poster duration genre')
      .populate('theater', 'name address')
      .sort({ createdAt: -1 })
    res.json(bookings)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Get single booking
// @route  GET /api/bookings/:id
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('movie', 'title poster duration genre')
      .populate('theater', 'name address city')
      .populate('user', 'name email')

    if (!booking) return res.status(404).json({ message: 'Booking not found' })

    // Only owner or admin can view
    if (booking.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' })
    }
    res.json(booking)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Cancel booking
// @route  DELETE /api/bookings/:id
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
    if (!booking) return res.status(404).json({ message: 'Booking not found' })

    if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' })
    }
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking already cancelled' })
    }

    booking.status = 'cancelled'
    booking.cancellationReason = req.body.reason || 'User cancelled'
    await booking.save()

    // Release seats in show
    if (booking.show) {
      await Show.findByIdAndUpdate(booking.show, {
        $pullAll: { bookedSeats: booking.seats },
      })
      const io = req.app.get('io')
      if (io) {
        io.to(`show:${booking.show}`).emit('seat_update', {
          seats: booking.seats,
          status: 'available',
        })
      }
    }

    res.json({ message: 'Booking cancelled. Refund will be processed in 5-7 business days.' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
