// server/routes/theaters.js
const express = require('express')
const router  = express.Router()
const ctrl    = require('../controllers/theatersController')
const { protect, authorize } = require('../middleware/auth')

router.get('/',      ctrl.getTheaters)
router.get('/:id',   ctrl.getTheater)
router.post('/',     protect, authorize('admin'), ctrl.createTheater)
router.put('/:id',   protect, authorize('admin'), ctrl.updateTheater)
router.delete('/:id',protect, authorize('admin'), ctrl.deleteTheater)

module.exports = router
