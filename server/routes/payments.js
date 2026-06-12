// server/routes/payments.js
const express = require('express')
const router  = express.Router()
const ctrl    = require('../controllers/paymentsController')
const { protect } = require('../middleware/auth')

router.post('/create', protect, ctrl.createPaymentOrder)
router.post('/verify', protect, ctrl.verifyPayment)

module.exports = router
