// server/controllers/paymentsController.js
const crypto  = require('crypto')
const Payment = require('../models/Payment')

// Lazily initialise Razorpay so the server still starts without credentials
let Razorpay
try { Razorpay = require('razorpay') } catch {}

const getRazorpay = () => {
  if (!Razorpay) return null
  return new Razorpay({
    key_id:     process.env.RAZORPAY_KEY_ID     || 'rzp_test_dummy',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret',
  })
}

// @desc   Create Razorpay order
// @route  POST /api/payments/create
exports.createPaymentOrder = async (req, res) => {
  try {
    const { amount } = req.body
    const razorpay = getRazorpay()

    let orderId = `order_demo_${Date.now()}`
    let razorpayAmount = amount * 100

    if (razorpay && process.env.RAZORPAY_KEY_ID !== 'rzp_test_dummy') {
      const order = await razorpay.orders.create({
        amount: razorpayAmount,
        currency: 'INR',
        receipt: `receipt_${Date.now()}`,
      })
      orderId = order.id
    }

    const payment = await Payment.create({
      user: req.user.id,
      razorpayOrderId: orderId,
      amount,
      status: 'created',
    })

    res.json({
      orderId,
      amount: razorpayAmount,
      currency: 'INR',
      paymentDbId: payment._id,
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Verify Razorpay payment signature
// @route  POST /api/payments/verify
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body

    // Skip signature check in demo mode
    if (razorpay_order_id?.startsWith('order_demo_')) {
      await Payment.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { razorpayPaymentId: razorpay_payment_id, status: 'paid' }
      )
      return res.json({ verified: true })
    }

    const secret = process.env.RAZORPAY_KEY_SECRET || 'dummy_secret'
    const body   = razorpay_order_id + '|' + razorpay_payment_id
    const expected = crypto.createHmac('sha256', secret).update(body).digest('hex')

    if (expected !== razorpay_signature) {
      return res.status(400).json({ message: 'Payment verification failed' })
    }

    await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      { razorpayPaymentId: razorpay_payment_id, razorpaySignature: razorpay_signature, status: 'paid' }
    )

    res.json({ verified: true })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
