require('dotenv').config()

/**
 * Payment service — currently configured for Stripe.
 * To switch to Kapital Bank, PASHA Bank, or eManat,
 * replace the stripe sections with the appropriate SDK calls.
 */

const PRICES = {
  standard: 1500, // 15.00 AZN in qəpik
  premium:  2500, // 25.00 AZN in qəpik
}

const PRICE_LABELS = {
  standard: '15.00 AZN',
  premium:  '25.00 AZN',
}

/**
 * Create a payment session and return the payment URL
 * Returns { payment_url, payment_id }
 */
const createPaymentSession = async (order) => {
  const provider = process.env.PAYMENT_PROVIDER || 'stripe'

  if (provider === 'stripe') {
    return createStripeSession(order)
  }

  if (provider === 'mock') {
    // For development/testing: skip payment
    return {
      payment_url: null,
      payment_id: `mock_${Date.now()}`,
    }
  }

  throw new Error(`Unknown payment provider: ${provider}`)
}

const createStripeSession = async (order) => {
  const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    line_items: [
      {
        price_data: {
          currency: 'azn',
          product_data: {
            name: `VIN Yoxlama — ${order.package === 'premium' ? 'Premium' : 'Standart'} Paket`,
            description: `VIN: ${order.vin} | ${order.car_brand}`,
          },
          unit_amount: PRICES[order.package] || PRICES.standard,
        },
        quantity: 1,
      },
    ],
    customer_email: order.email,
    metadata: {
      order_id: String(order.id),
      vin: order.vin,
    },
    success_url: `${process.env.STRIPE_SUCCESS_URL || process.env.FRONTEND_URL + '/success'}?order=${order.id}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: process.env.STRIPE_CANCEL_URL || process.env.FRONTEND_URL + '/#order',
  })

  return {
    payment_url: session.url,
    payment_id: session.id,
  }
}

/**
 * Verify Stripe webhook and return order_id
 */
const verifyStripeWebhook = (rawBody, signature) => {
  const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
  const event = stripe.webhooks.constructEvent(
    rawBody,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET
  )
  return event
}

module.exports = { createPaymentSession, verifyStripeWebhook, PRICES, PRICE_LABELS }
