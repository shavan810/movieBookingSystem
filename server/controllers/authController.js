// server/controllers/authController.js
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const User = require('../models/User')
const sendEmail = require('../utils/sendEmail')

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  })

const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user._id)
  const { password, ...userData } = user.toObject()
  res.status(statusCode).json({ token, user: userData })
}

// @desc   Register user
// @route  POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, mobile, password, role } = req.body
    const existing = await User.findOne({ email })
    if (existing) return res.status(400).json({ message: 'Email already registered' })

    // Only allow admin to create admin accounts
    const userRole = role === 'admin' ? 'user' : (role || 'user')
    const user = await User.create({ name, email, mobile, password, role: userRole })
    sendTokenResponse(user, 201, res)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Login user
// @route  POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password)
      return res.status(400).json({ message: 'Please provide email and password' })

    const user = await User.findOne({ email }).select('+password')
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' })

    if (!user.isActive)
      return res.status(403).json({ message: 'Account has been deactivated' })

    sendTokenResponse(user, 200, res)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Get current user profile
// @route  GET /api/auth/profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('wishlist', 'title poster rating')
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Update profile
// @route  PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, mobile, avatar } = req.body
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, mobile, avatar },
      { new: true, runValidators: true }
    )
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Change password
// @route  PUT /api/auth/change-password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body
    const user = await User.findById(req.user.id).select('+password')
    if (!(await user.matchPassword(currentPassword)))
      return res.status(400).json({ message: 'Current password is incorrect' })
    user.password = newPassword
    await user.save()
    res.json({ message: 'Password changed successfully' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Forgot password
// @route  POST /api/auth/forgotpassword
exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email })
    if (!user) return res.status(404).json({ message: 'No user found with that email' })

    const resetToken = crypto.randomBytes(20).toString('hex')
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex')
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000 // 10 min
    await user.save()

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`
    try {
      await sendEmail({
        email: user.email,
        subject: 'CineBook Password Reset',
        html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. Link expires in 10 minutes.</p>`,
      })
    } catch {}

    res.json({ message: 'Password reset email sent' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

// @desc   Reset password
// @route  PUT /api/auth/resetpassword/:token
exports.resetPassword = async (req, res) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex')
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    })
    if (!user) return res.status(400).json({ message: 'Invalid or expired reset token' })

    user.password = req.body.password
    user.resetPasswordToken = undefined
    user.resetPasswordExpire = undefined
    await user.save()
    sendTokenResponse(user, 200, res)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}
