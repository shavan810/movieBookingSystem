// server/routes/contributor.js
const express = require('express')
const router  = express.Router()
const ctrl    = require('../controllers/contributorController')
const { protect } = require('../middleware/auth')

router.post('/movies',       protect, ctrl.submitMovie)
router.get('/movies',        protect, ctrl.getMyMovies)
router.put('/movies/:id',    protect, ctrl.updateMyMovie)
router.delete('/movies/:id', protect, ctrl.deleteMyMovie)

module.exports = router
