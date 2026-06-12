// server/models/Screen.js
const mongoose = require('mongoose')

const seatSchema = new mongoose.Schema({
  row: { type: String, required: true },
  number: { type: Number, required: true },
  category: { type: String, enum: ['silver', 'gold', 'platinum', 'vip'], default: 'silver' },
  isActive: { type: Boolean, default: true },
})

const screenSchema = new mongoose.Schema({
  name: { type: String, required: true },
  theater: { type: mongoose.Schema.Types.ObjectId, ref: 'Theater', required: true },
  totalSeats: { type: Number, required: true },
  seats: [seatSchema],
  screenType: { type: String, enum: ['standard', 'imax', '4dx', 'dolby'], default: 'standard' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

module.exports = mongoose.model('Screen', screenSchema)
