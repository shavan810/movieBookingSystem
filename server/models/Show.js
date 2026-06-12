// server/models/Show.js
const mongoose = require('mongoose')

const showSchema = new mongoose.Schema({
  movie: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
  theater: { type: mongoose.Schema.Types.ObjectId, ref: 'Theater', required: true },
  screen: { type: mongoose.Schema.Types.ObjectId, ref: 'Screen' },
  date: { type: String, required: true },          // "YYYY-MM-DD"
  timings: [{ type: String }],                     // ["10:00", "14:00", ...]
  prices: {
    silver:   { type: Number, default: 150 },
    gold:     { type: Number, default: 250 },
    platinum: { type: Number, default: 400 },
    vip:      { type: Number, default: 700 },
  },
  bookedSeats: [{ type: String }],                 // ["A1", "B3", …]
  status: { type: String, enum: ['active', 'cancelled', 'housefull'], default: 'active' },
}, { timestamps: true })

showSchema.index({ movie: 1, date: 1 })
showSchema.index({ theater: 1, date: 1 })

module.exports = mongoose.model('Show', showSchema)
