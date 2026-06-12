// server/routes/admin.js
const express = require('express')
const router  = express.Router()
const ctrl    = require('../controllers/adminController')
const { protect, authorize } = require('../middleware/auth')

const isAdmin = [protect, authorize('admin')]

router.get('/stats',                    ...isAdmin, ctrl.getStats)
router.get('/bookings',                 ...isAdmin, ctrl.getAllBookings)
router.get('/users',                    ...isAdmin, ctrl.getAllUsers)
router.delete('/users/:id',             ...isAdmin, ctrl.deleteUser)
router.put('/users/:id/role',           ...isAdmin, ctrl.updateUserRole)
router.get('/submitted-movies',         ...isAdmin, ctrl.getSubmittedMovies)
router.put('/approve-movie/:id',        ...isAdmin, ctrl.approveMovie)
router.put('/reject-movie/:id',         ...isAdmin, ctrl.rejectMovie)

module.exports = router
