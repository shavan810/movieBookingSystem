// server/controllers/showsController.js
const Show = require('../models/Show')

exports.getShows = async (req, res) => {
  try {
    const { movieId, theaterId, date } = req.query
    const query = { status: 'active' }
    if (movieId)   query.movie   = movieId
    if (theaterId) query.theater = theaterId
    if (date)      query.date    = date

    const shows = await Show.find(query)
      .populate('movie',   'title poster duration language genre rating')
      .populate('theater', 'name address city facilities')
      .sort({ date: 1 })
    res.json(shows)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.getShow = async (req, res) => {
  try {
    const show = await Show.findById(req.params.id)
      .populate('movie',   'title poster duration')
      .populate('theater', 'name address')
    if (!show) return res.status(404).json({ message: 'Show not found' })
    res.json(show)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

exports.createShow = async (req, res) => {
  try {
    const show = await Show.create(req.body)
    const populated = await Show.findById(show._id)
      .populate('movie',   'title')
      .populate('theater', 'name')
    res.status(201).json(populated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

exports.updateShow = async (req, res) => {
  try {
    const show = await Show.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('movie',   'title')
      .populate('theater', 'name')
    if (!show) return res.status(404).json({ message: 'Show not found' })
    res.json(show)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

exports.deleteShow = async (req, res) => {
  try {
    await Show.findByIdAndDelete(req.params.id)
    res.json({ message: 'Show deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
