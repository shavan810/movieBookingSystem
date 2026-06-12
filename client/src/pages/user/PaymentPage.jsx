// src/pages/user/PaymentPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { createBooking } from '../../store/slices/bookingSlice'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { FiLock, FiCreditCard, FiSmartphone, FiCheck, FiArrowLeft } from 'react-icons/fi'

const CONVENIENCE_FEE = 30
const TAXES_PERCENT = 0.18

export default function PaymentPage() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { selectedSeats, selectedShow, selectedTheater } = useSelector(s => s.booking)
  const { user } = useSelector(s => s.auth)
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [processing, setProcessing] = useState(false)
  const [upiId, setUpiId] = useState('')

  const subtotal = selectedSeats.reduce((sum, s) => sum + (s.price || 0), 0)
  const taxes = Math.round(subtotal * TAXES_PERCENT)
  const total = subtotal + CONVENIENCE_FEE + taxes

  const handleRazorpay = async () => {
    setProcessing(true)
    try {
      // Create order on backend
      const { data: order } = await api.post('/payments/create', { amount: total })

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY || 'rzp_test_dummy',
        amount: order.amount,
        currency: 'INR',
        name: 'CineBook',
        description: `Movie Ticket - ${selectedShow?.movieTitle || 'Movie'}`,
        order_id: order.orderId,
        prefill: { name: user?.name, email: user?.email, contact: user?.mobile },
        theme: { color: '#EF4444' },
        handler: async (response) => {
          try {
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            })

            const result = await dispatch(createBooking({
              showId: selectedShow?._id,
              seats: selectedSeats.map(s => s._id),
              totalAmount: total,
              paymentId: response.razorpay_payment_id,
            }))

            if (result.meta.requestStatus === 'fulfilled') {
              toast.success('Booking confirmed!')
              navigate(`/booking/${result.payload._id}`)
            }
          } catch { toast.error('Payment verification failed') }
        },
        modal: { ondismiss: () => { setProcessing(false); toast.error('Payment cancelled') } }
      }

      if (window.Razorpay) {
        new window.Razorpay(options).open()
      } else {
        // Demo mode - simulate success
        const result = await dispatch(createBooking({
          showId: selectedShow?._id || 'demo_show',
          seats: selectedSeats.map(s => s._id),
          totalAmount: total,
          paymentId: `pay_demo_${Date.now()}`,
        }))
        if (result.meta.requestStatus === 'fulfilled') {
          toast.success('Booking confirmed! (Demo Mode)')
          navigate(`/booking/${result.payload._id || 'demo_booking'}`)
        } else {
          // Navigate with dummy booking id
          navigate('/booking/demo_booking_123')
        }
      }
    } catch (err) {
      toast.error('Payment initiation failed')
      setProcessing(false)
    }
  }

  if (!selectedSeats?.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted mb-4">No seats selected</p>
          <button onClick={() => navigate('/movies')} className="btn-primary">Browse Movies</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-muted hover:text-white text-sm mb-6 transition-colors">
          <FiArrowLeft /> Back
        </button>

        <h1 className="text-2xl font-bold mb-8">Complete Your Booking</h1>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Payment Methods */}
          <div className="lg:col-span-3 space-y-5">
            <div className="card p-5">
              <h2 className="font-semibold mb-4 flex items-center gap-2">
                <FiCreditCard /> Payment Method
              </h2>
              <div className="space-y-3">
                {[
                  { id: 'card', label: 'Credit / Debit Card', icon: <FiCreditCard />, desc: 'Visa, Mastercard, Rupay' },
                  { id: 'upi', label: 'UPI', icon: <FiSmartphone />, desc: 'GPay, PhonePe, Paytm' },
                  { id: 'wallet', label: 'Wallet', icon: '💳', desc: 'Paytm, Amazon Pay' },
                ].map(method => (
                  <label key={method.id}
                    className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                      paymentMethod === method.id ? 'border-primary bg-primary/5' : 'border-white/10 hover:border-white/20'
                    }`}>
                    <input type="radio" name="payment" value={method.id} checked={paymentMethod === method.id}
                      onChange={e => setPaymentMethod(e.target.value)} className="hidden" />
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      paymentMethod === method.id ? 'border-primary' : 'border-white/30'
                    }`}>
                      {paymentMethod === method.id && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                    </div>
                    <span className="text-lg">{method.icon}</span>
                    <div>
                      <p className="font-medium text-sm">{method.label}</p>
                      <p className="text-xs text-muted">{method.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {paymentMethod === 'card' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-5 space-y-4">
                <div>
                  <label className="label">Card Number</label>
                  <input placeholder="4242 4242 4242 4242" className="input" maxLength={19} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Expiry</label>
                    <input placeholder="MM / YY" className="input" />
                  </div>
                  <div>
                    <label className="label">CVV</label>
                    <input placeholder="•••" className="input" type="password" maxLength={4} />
                  </div>
                </div>
                <div>
                  <label className="label">Cardholder Name</label>
                  <input placeholder="As on card" className="input" defaultValue={user?.name} />
                </div>
              </motion.div>
            )}

            {paymentMethod === 'upi' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
                <label className="label">UPI ID</label>
                <input value={upiId} onChange={e => setUpiId(e.target.value)}
                  placeholder="yourname@upi" className="input" />
                <p className="text-xs text-muted mt-2">You'll receive a payment request on your UPI app</p>
              </motion.div>
            )}

            <div className="flex items-center gap-2 text-xs text-muted">
              <FiLock className="text-green-400" />
              <span>Secured by 256-bit SSL encryption. Your payment info is never stored.</span>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-2">
            <div className="card p-5 sticky top-24">
              <h2 className="font-semibold mb-4">Order Summary</h2>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-muted">Seats ({selectedSeats.length})</span>
                  <span className="font-medium">{selectedSeats.map(s => s._id).join(', ')}</span>
                </div>
                {selectedShow && (
                  <div className="flex justify-between">
                    <span className="text-muted">Show Time</span>
                    <span>{selectedShow.selectedTime}</span>
                  </div>
                )}
                {selectedTheater && (
                  <div className="flex justify-between">
                    <span className="text-muted">Theater</span>
                    <span className="text-right max-w-[60%]">{selectedTheater.name}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-white/10 pt-4 space-y-2.5 text-sm mb-5">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Convenience Fee</span>
                  <span>₹{CONVENIENCE_FEE}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Taxes (18%)</span>
                  <span>₹{taxes}</span>
                </div>
                <div className="flex justify-between font-bold text-base border-t border-white/10 pt-3">
                  <span>Total</span>
                  <span className="text-primary">₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button onClick={handleRazorpay} disabled={processing} className="btn-primary w-full py-3.5 text-base">
                {processing ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <FiLock /> Pay ₹{total.toLocaleString('en-IN')}
                  </span>
                )}
              </button>

              <p className="text-xs text-muted text-center mt-3">
                By proceeding, you agree to our Terms & Cancellation Policy
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
