// server/controllers/contributorController.js
const Movie = require('../models/Movie')

// @desc   Submit a new movie (contributor)
// @route  POST /api/contributor/movies
exports.submitMovie = async (req, res) => {
  try {
    const movie = await Movie.create({
      ...req.body,
      uploadedBy: req.user.id,
      status: 'pending',
    })
    res.status(201).json(movie)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// @desc   Get own movies (contributor)
// @route  GET /api/contributor/movies
exports.getMyMovies = async (req, res) => {
  try {
    const movies = await Movie.find({ uploadedBy: req.user.id }).sort({ createdAt: -1 })
    res.json(movies)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Update own pending movie
// @route  PUT /api/contributor/movies/:id
exports.updateMyMovie = async (req, res) => {
  try {
    const movie = await Movie.findOne({ _id: req.params.id, uploadedBy: req.user.id })
    if (!movie) return res.status(404).json({ message: 'Movie not found or not yours' })
    if (movie.status === 'approved') {
      return res.status(403).json({ message: 'Cannot edit an approved movie' })
    }
    const updated = await Movie.findByIdAndUpdate(
      req.params.id,
      { ...req.body, status: 'pending' },
      { new: true }
    )
    res.json(updated)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// @desc   Delete own pending/rejected movie
// @route  DELETE /api/contributor/movies/:id
exports.deleteMyMovie = async (req, res) => {
  try {
    const movie = await Movie.findOne({ _id: req.params.id, uploadedBy: req.user.id })
    if (!movie) return res.status(404).json({ message: 'Movie not found or not yours' })
    if (movie.status === 'approved') {
      return res.status(403).json({ message: 'Cannot delete an approved movie' })
    }
    await Movie.findByIdAndDelete(req.params.id)
    res.json({ message: 'Movie deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Leaderboard
// @route  GET /api/contributors/leaderboard
exports.getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await Movie.aggregate([
      { $match: { status: 'approved', uploadedBy: { $ne: null } } },
      {
        $group: {
          _id: '$uploadedBy',
          moviesCount: { $sum: 1 },
          totalViews: { $sum: '$views' },
          avgRating:  { $avg: '$rating' },
        },
      },
      { $sort: { moviesCount: -1 } },
      { $limit: 20 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $project: {
          name:        '$user.name',
          moviesCount: 1,
          totalViews:  1,
          avgRating:   { $round: ['$avgRating', 1] },
        },
      },
    ])
    res.json(leaderboard)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
