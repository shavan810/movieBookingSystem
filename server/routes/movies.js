// server/routes/movies.js
const express = require('express')
const router  = express.Router()
const ctrl    = require('../controllers/moviesController')
const { protect, authorize } = require('../middleware/auth')

router.get('/trending',           ctrl.getTrending)
router.get('/wishlist',           protect, ctrl.getWishlist)
router.get('/',                   ctrl.getMovies)
router.get('/:id',                ctrl.getMovie)
router.post('/',                  protect, authorize('admin'), ctrl.createMovie)
router.put('/:id',                protect, authorize('admin'), ctrl.updateMovie)
router.delete('/:id',             protect, authorize('admin'), ctrl.deleteMovie)
router.post('/:id/reviews',       protect, ctrl.addReview)
router.post('/:id/wishlist',      protect, ctrl.toggleWishlist)

module.exports = router
