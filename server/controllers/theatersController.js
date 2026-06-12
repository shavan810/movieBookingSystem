// server/controllers/theatersController.js
const Theater = require('../models/Theater')
const Show    = require('../models/Show')

exports.getTheaters = async (req, res) => {
  try {
    const { movieId, city } = req.query
    const query = { isActive: true }
    if (city) query.city = new RegExp(city, 'i')

    // If movieId requested, find theaters that have active shows for this movie
    if (movieId) {
      const shows = await Show.find({ movie: movieId, status: 'active' }).distinct('theater')
      query._id = { $in: shows }
    }

    const theaters = await Theater.find(query).sort({ name: 1 })
    res.json(theaters)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getTheater = async (req, res) => {
  try {
    const theater = await Theater.findById(req.params.id)
    if (!theater) return res.status(404).json({ message: 'Theater not found' })
    res.json(theater)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.createTheater = async (req, res) => {
  try {
    const theater = await Theater.create(req.body)
    res.status(201).json(theater)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

exports.updateTheater = async (req, res) => {
  try {
    const theater = await Theater.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!theater) return res.status(404).json({ message: 'Theater not found' })
    res.json(theater)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

exports.deleteTheater = async (req, res) => {
  try {
    await Theater.findByIdAndDelete(req.params.id)
    res.json({ message: 'Theater deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
