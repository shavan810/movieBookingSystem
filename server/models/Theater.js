// server/models/Theater.js
const mongoose = require('mongoose')

const theaterSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Theater name is required'], trim: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: String,
  pincode: String,
  screens: { type: Number, default: 1 },
  facilities: [String],
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

module.exports = mongoose.model('Theater', theaterSchema)
