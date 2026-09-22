import { env } from '@/config/env'
import { toPaisa } from '@/utils/checkoutCalculations'

const CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js'
const SCRIPT_TIMEOUT = 15000

// Load the Razorpay checkout script (only once) and resolve when it is ready.
const loadRazorpayScript = () => {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve()
      return
    }

    let script = document.querySelector(`script[src="${CHECKOUT_SRC}"]`)
    if (!script) {
      script = document.createElement('script')
      script.src = CHECKOUT_SRC
      script.async = true
      document.body.appendChild(script)
    }

    const timeout = setTimeout(() => {
      script.removeEventListener('load', handleLoad)
      script.removeEventListener('error', handleError)
      reject(new Error('Razorpay SDK failed to load. Check your internet connection and reload.'))
    }, SCRIPT_TIMEOUT)

    function handleLoad() {
      clearTimeout(timeout)
      if (window.Razorpay) {
        resolve()
      } else {
        reject(new Error('Razorpay SDK loaded but is unavailable.'))
      }
    }

    function handleError() {
      clearTimeout(timeout)
      reject(new Error('Unable to load Razorpay. Please try again later.'))
    }

    script.addEventListener('load', handleLoad)
    script.addEventListener('error', handleError)
  })
}

// Open the Razorpay checkout. The returned promise always resolves
// with a status so the caller can react without a try/catch.
export const openRazorpayCheckout = async ({
  amount,
  customerName,
  email,
  contact,
  description = 'DevTech Technology Store',
  onSuccess,
  onFailure,
  onCancel,
}) => {
  if (!env.RAZORPAY_KEY_ID) {
    throw new Error('Razorpay payment is not configured. Please set VITE_RAZORPAY_KEY_ID.')
  }

  await loadRazorpayScript()

  return new Promise((resolve) => {
    const options = {
      key: env.RAZORPAY_KEY_ID,
      amount: toPaisa(amount),
      currency: 'INR',
      name: env.APP_NAME || 'DevTech',
      description,
      prefill: {
        name: customerName || '',
        email: email || '',
        contact: contact || '',
      },
      theme: { color: '#2563eb' },
      handler: (response) => {
        const paymentId = response?.razorpay_payment_id
        if (onSuccess) onSuccess(response)
        resolve({ status: 'success', paymentId })
      },
      modal: {
        ondismiss: () => {
          if (onCancel) onCancel()
          resolve({ status: 'cancelled' })
        },
      },
    }

    let razorpay
    try {
      razorpay = new window.Razorpay(options)
    } catch (error) {
      if (onFailure) onFailure(error)
      resolve({ status: 'failed' })
      return
    }

    razorpay.on('payment.failed', (response) => {
      if (onFailure) onFailure(response)
      resolve({ status: 'failed' })
    })

    razorpay.open()
  })
}