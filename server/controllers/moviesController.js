// server/controllers/moviesController.js
const Movie = require('../models/Movie')
const User = require('../models/User')

// @desc   Get all movies (with filters)
// @route  GET /api/movies
exports.getMovies = async (req, res) => {
  try {
    const { search, genre, language, rating, status, sort, limit = 20, page = 1 } = req.query
    const query = {}

    // Public: only approved; admin: any status
    if (req.user?.role === 'admin') {
      if (status) query.status = status
    } else {
      query.status = status || 'approved'
    }

    if (search) query.$text = { $search: search }
    if (genre)  query.genre = { $in: [genre] }
    if (language) query.language = language
    if (rating) query.rating = { $gte: parseFloat(rating) }

    const sortOptions = {
      popular:  { views: -1 },
      newest:   { releaseDate: -1 },
      rating:   { rating: -1 },
      az:       { title: 1 },
    }

    const movies = await Movie.find(query)
      .populate('uploadedBy', 'name')
      .sort(sortOptions[sort] || sortOptions.popular)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .lean()

    const total = await Movie.countDocuments(query)
    res.json({ movies, total, page: Number(page) })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Get trending (most viewed)
// @route  GET /api/movies/trending
exports.getTrending = async (req, res) => {
  try {
    const movies = await Movie.find({ status: 'approved' })
      .sort({ views: -1 })
      .limit(10)
      .lean()
    res.json(movies)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Get single movie
// @route  GET /api/movies/:id
exports.getMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id)
      .populate('uploadedBy', 'name')
      .populate('reviews.user', 'name')
    if (!movie) return res.status(404).json({ message: 'Movie not found' })

    // Increment view count
    await Movie.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } })

    // Check wishlist
    let isWishlisted = false
    if (req.user) {
      const user = await User.findById(req.user.id)
      isWishlisted = user.wishlist.some(id => id.toString() === req.params.id)
    }

    res.json({ ...movie.toObject(), isWishlisted })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Create movie (admin)
// @route  POST /api/movies
exports.createMovie = async (req, res) => {
  try {
    const movie = await Movie.create({ ...req.body, uploadedBy: req.user.id })
    res.status(201).json(movie)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// @desc   Update movie (admin)
// @route  PUT /api/movies/:id
exports.updateMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!movie) return res.status(404).json({ message: 'Movie not found' })
    res.json(movie)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// @desc   Delete movie (admin)
// @route  DELETE /api/movies/:id
exports.deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id)
    if (!movie) return res.status(404).json({ message: 'Movie not found' })
    res.json({ message: 'Movie deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Add review
// @route  POST /api/movies/:id/reviews
exports.addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body
    const movie = await Movie.findById(req.params.id)
    if (!movie) return res.status(404).json({ message: 'Movie not found' })

    // One review per user
    const already = movie.reviews.find(r => r.user.toString() === req.user.id)
    if (already) return res.status(400).json({ message: 'You have already reviewed this movie' })

    movie.reviews.push({ user: req.user.id, rating, comment })

    // Recalculate average rating
    movie.rating = movie.reviews.reduce((acc, r) => acc + r.rating, 0) / movie.reviews.length
    movie.rating = Math.round(movie.rating * 10) / 10
    await movie.save()

    res.status(201).json({ message: 'Review added' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Toggle wishlist
// @route  POST /api/movies/:id/wishlist
exports.toggleWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    const movieId = req.params.id
    const idx = user.wishlist.findIndex(id => id.toString() === movieId)
    if (idx >= 0) {
      user.wishlist.splice(idx, 1)
    } else {
      user.wishlist.push(movieId)
    }
    await user.save()
    res.json({ wishlisted: idx < 0 })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Get user wishlist
// @route  GET /api/movies/wishlist
exports.getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('wishlist')
    res.json(user.wishlist)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
