// server/routes/bookings.js
const express = require('express')
const router  = express.Router()
const ctrl    = require('../controllers/bookingsController')
const { protect } = require('../middleware/auth')

router.post('/',       protect, ctrl.createBooking)
router.get('/my',      protect, ctrl.getMyBookings)
router.get('/:id',     protect, ctrl.getBooking)
router.delete('/:id',  protect, ctrl.cancelBooking)

module.exports = router
