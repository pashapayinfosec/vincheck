const express = require('express')
const router = express.Router()
const { query } = require('../db')
const { notifyNewOrder } = require('../services/telegram')
const { sendOrderConfirmation } = require('../services/email')
const { createPaymentSession } = require('../services/payment')

// POST /api/orders — create new order
router.post('/', async (req, res) => {
  const {
    vin,
    car_brand,
    full_name,
    phone,
    email,
    delivery_method,
    telegram_username,
    package: pkg,
  } = req.body

  // Validation
  const errors = {}
  if (!vin || vin.length !== 17) errors.vin = 'VIN kodu 17 simvoldan ibarət olmalıdır'
  if (!car_brand) errors.car_brand = 'Avtomobil markası tələb olunur'
  if (!full_name) errors.full_name = 'Ad soyad tələb olunur'
  if (!phone) errors.phone = 'Telefon tələb olunur'
  if (!email || !email.includes('@')) errors.email = 'Düzgün email tələb olunur'
  if (!['email', 'telegram'].includes(delivery_method)) errors.delivery_method = 'Göndərmə üsulu seçin'
  if (delivery_method === 'telegram' && !telegram_username) errors.telegram_username = 'Telegram username tələb olunur'
  if (!['standard', 'premium'].includes(pkg)) errors.package = 'Düzgün paket seçin'

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Validasiya xətası', errors })
  }

  try {
    // Save order to database
    const result = await query(
      `INSERT INTO orders (vin, car_brand, full_name, phone, email, delivery_method, telegram_username, package, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'new')
       RETURNING *`,
      [vin.toUpperCase(), car_brand, full_name, phone, email, delivery_method, telegram_username || null, pkg]
    )
    const order = result.rows[0]

    // Create payment session
    let paymentUrl = null
    let paymentId = null

    try {
      const payment = await createPaymentSession(order)
      paymentUrl = payment.payment_url
      paymentId = payment.payment_id

      if (paymentId) {
        await query(
          'UPDATE orders SET payment_id = $1 WHERE id = $2',
          [paymentId, order.id]
        )
      }
    } catch (payErr) {
      console.error('Payment session error:', payErr.message)
      // Continue without payment redirect for dev/mock mode
    }

    // Notify admin via Telegram
    notifyNewOrder({ ...order, id: order.id }).catch(err =>
      console.error('Telegram notify error:', err.message)
    )

    // Send confirmation email
    sendOrderConfirmation(order).catch(err =>
      console.error('Confirmation email error:', err.message)
    )

    return res.status(201).json({
      success: true,
      order_id: order.id,
      payment_url: paymentUrl,
    })
  } catch (err) {
    console.error('Create order error:', err)
    return res.status(500).json({ error: 'Server xətası baş verdi' })
  }
})

// POST /api/orders/webhook — Stripe webhook
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature']
  if (!sig) return res.status(400).json({ error: 'No signature' })

  try {
    const { verifyStripeWebhook } = require('../services/payment')
    const event = verifyStripeWebhook(req.body, sig)

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object
      const orderId = session.metadata?.order_id

      if (orderId) {
        await query(
          `UPDATE orders SET status = 'paid', payment_status = 'completed' WHERE id = $1`,
          [parseInt(orderId)]
        )
        console.log(`✅ Payment completed for order #${orderId}`)
      }
    }

    res.json({ received: true })
  } catch (err) {
    console.error('Webhook error:', err.message)
    res.status(400).json({ error: err.message })
  }
})

// GET /api/orders/:id/status — Check order status (public)
router.get('/:id/status', async (req, res) => {
  try {
    const result = await query(
      'SELECT id, status, vin, created_at FROM orders WHERE id = $1',
      [parseInt(req.params.id)]
    )
    if (!result.rows.length) return res.status(404).json({ error: 'Sifariş tapılmadı' })
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Server xətası' })
  }
})

module.exports = router
