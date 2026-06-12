// server/models/Booking.js
const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema({
  bookingId: { type: String, unique: true },
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User',  required: true },
  show:    { type: mongoose.Schema.Types.ObjectId, ref: 'Show' },
  movie:   { type: mongoose.Schema.Types.ObjectId, ref: 'Movie' },
  theater: { type: mongoose.Schema.Types.ObjectId, ref: 'Theater' },
  seats:   [{ type: String }],
  showTime:  String,
  showDate:  String,
  totalAmount: { type: Number, required: true },
  convenienceFee: { type: Number, default: 30 },
  taxes:          { type: Number, default: 0 },
  paymentId: String,
  paymentMethod: { type: String, default: 'razorpay' },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'refunded'], default: 'confirmed' },
  qrData: String,
  cancellationReason: String,
  refundAmount: Number,
}, { timestamps: true })

// Auto-generate readable booking ID
bookingSchema.pre('save', function (next) {
  if (!this.bookingId) {
    this.bookingId = 'CB' + Math.random().toString(36).substr(2, 8).toUpperCase()
  }
  if (!this.qrData) {
    this.qrData = JSON.stringify({
      bookingId: this.bookingId,
      seats: this.seats,
      showTime: this.showTime,
    })
  }
  next()
})

module.exports = mongoose.model('Booking', bookingSchema)
