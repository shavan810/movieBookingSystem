// server/models/Payment.js
const mongoose = require('mongoose')

const paymentSchema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  razorpayOrderId:   String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  amount:   { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status:   { type: String, enum: ['created', 'paid', 'failed', 'refunded'], default: 'created' },
  method:   String,
  refundId: String,
  refundAmount: Number,
  refundedAt: Date,
}, { timestamps: true })

module.exports = mongoose.model('Payment', paymentSchema)
