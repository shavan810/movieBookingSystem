// server/models/Movie.js
const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 10 },
  comment: { type: String, maxlength: 1000 },
}, { timestamps: true })

const movieSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true },
  description: { type: String, maxlength: 2000 },
  genre: [{ type: String, enum: ['Action','Comedy','Drama','Horror','Thriller','Romance','Sci-Fi','Animation','Documentary','Mystery','Biography','Fantasy','Crime'] }],
  language: { type: String, default: 'Hindi' },
  duration: { type: Number, min: 1 },
  releaseDate: Date,
  poster: String,
  banner: String,
  trailer: String,
  cast: [String],
  director: String,
  rating: { type: Number, min: 0, max: 10, default: 0 },
  reviews: [reviewSchema],
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved' },
  rejectionNote: String,
  views: { type: Number, default: 0 },
  category: { type: String, enum: ['U', 'UA', 'A', 'S'], default: 'UA' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

movieSchema.index({ title: 'text', director: 'text', cast: 'text' })
movieSchema.index({ status: 1, releaseDate: -1 })

module.exports = mongoose.model('Movie', movieSchema)
