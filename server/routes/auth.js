// server/routes/auth.js
const express = require('express')
const router  = express.Router()
const ctrl    = require('../controllers/authController')
const { protect } = require('../middleware/auth')

router.post('/register',               ctrl.register)
router.post('/login',                  ctrl.login)
router.post('/forgotpassword',         ctrl.forgotPassword)
router.put('/resetpassword/:token',    ctrl.resetPassword)
router.get('/profile',                 protect, ctrl.getProfile)
router.put('/profile',                 protect, ctrl.updateProfile)
router.put('/change-password',         protect, ctrl.changePassword)

module.exports = router
