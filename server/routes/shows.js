// server/routes/shows.js
const express = require('express')
const router  = express.Router()
const ctrl    = require('../controllers/showsController')
const { protect, authorize } = require('../middleware/auth')

router.get('/',       ctrl.getShows)
router.get('/:id',    ctrl.getShow)
router.post('/',      protect, authorize('admin'), ctrl.createShow)
router.put('/:id',    protect, authorize('admin'), ctrl.updateShow)
router.delete('/:id', protect, authorize('admin'), ctrl.deleteShow)

module.exports = router
