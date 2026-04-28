const express = require('express')
const router = express.Router()
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { query } = require('../db')
const authMiddleware = require('../middleware/auth')
const { sendPdfToCustomer: sendPdfEmail } = require('../services/email')
const { sendPdfToCustomer: sendPdfTelegram, notifyStatusUpdate } = require('../services/telegram')

// File upload config
const uploadDir = path.join(__dirname, '../../', process.env.UPLOAD_DIR || 'uploads')
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `order-${req.params.id}-${Date.now()}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: (parseInt(process.env.MAX_FILE_SIZE_MB) || 20) * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true)
    else cb(new Error('Yalnız PDF faylları qəbul edilir'))
  },
})

// POST /api/admin/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body

  const adminUser = process.env.ADMIN_USERNAME || 'admin'
  const adminPass = process.env.ADMIN_PASSWORD || 'admin123'

  if (username !== adminUser) {
    return res.status(401).json({ error: 'İstifadəçi adı və ya şifrə yanlışdır' })
  }

  // Simple password compare (for hashed passwords use bcrypt.compare)
  const isValid = password === adminPass
  if (!isValid) {
    return res.status(401).json({ error: 'İstifadəçi adı və ya şifrə yanlışdır' })
  }

  const token = jwt.sign(
    { username, role: 'admin' },
    process.env.JWT_SECRET || 'default_secret',
    { expiresIn: '24h' }
  )

  res.json({ token, username })
})

// All routes below require authentication
router.use(authMiddleware)

// GET /api/admin/orders — get all orders
router.get('/orders', async (req, res) => {
  try {
    const { status, limit = 100, offset = 0 } = req.query
    let q = 'SELECT * FROM orders'
    const params = []

    if (status && status !== 'all') {
      params.push(status)
      q += ` WHERE status = $${params.length}`
    }

    q += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`
    params.push(parseInt(limit), parseInt(offset))

    const result = await query(q, params)
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server xətası' })
  }
})

// GET /api/admin/orders/:id — get single order
router.get('/orders/:id', async (req, res) => {
  try {
    const result = await query('SELECT * FROM orders WHERE id = $1', [parseInt(req.params.id)])
    if (!result.rows.length) return res.status(404).json({ error: 'Sifariş tapılmadı' })
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Server xətası' })
  }
})

// PATCH /api/admin/orders/:id/status — update order status
router.patch('/orders/:id/status', async (req, res) => {
  const { status } = req.body
  const validStatuses = ['new', 'paid', 'checking', 'sent']

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Etibarsız status' })
  }

  try {
    const result = await query(
      'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
      [status, parseInt(req.params.id)]
    )
    if (!result.rows.length) return res.status(404).json({ error: 'Sifariş tapılmadı' })

    // Telegram notification for status update
    notifyStatusUpdate(result.rows[0]).catch(console.error)

    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Server xətası' })
  }
})

// PATCH /api/admin/orders/:id/notes — update notes
router.patch('/orders/:id/notes', async (req, res) => {
  const { notes } = req.body
  try {
    const result = await query(
      'UPDATE orders SET notes = $1 WHERE id = $2 RETURNING *',
      [notes, parseInt(req.params.id)]
    )
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Server xətası' })
  }
})

// POST /api/admin/orders/:id/pdf — upload PDF and send to customer
router.post('/orders/:id/pdf', upload.single('pdf'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'PDF fayl seçin' })

  const orderId = parseInt(req.params.id)
  const pdfUrl = `/uploads/${req.file.filename}`
  const pdfPath = req.file.path

  try {
    // Get order details
    const orderResult = await query('SELECT * FROM orders WHERE id = $1', [orderId])
    if (!orderResult.rows.length) return res.status(404).json({ error: 'Sifariş tapılmadı' })
    const order = orderResult.rows[0]

    // Save pdf_url to DB
    await query(
      'UPDATE orders SET pdf_url = $1, status = $2 WHERE id = $3',
      [pdfUrl, 'sent', orderId]
    )

    // Send to customer
    let sendError = null
    try {
      if (order.delivery_method === 'telegram' && order.telegram_username) {
        await sendPdfTelegram(order.telegram_username, pdfPath, order)
      } else {
        await sendPdfEmail(order.email, pdfPath, order)
      }
    } catch (err) {
      sendError = err.message
      console.error('Send PDF error:', err.message)
    }

    res.json({
      success: true,
      pdf_url: pdfUrl,
      sent: !sendError,
      send_error: sendError,
    })
  } catch (err) {
    console.error('Upload PDF error:', err)
    res.status(500).json({ error: 'Server xətası' })
  }
})

// GET /api/admin/stats — dashboard statistics
router.get('/stats', async (req, res) => {
  try {
    const result = await query(`
      SELECT
        COUNT(*) FILTER (WHERE status = 'new')      AS new_count,
        COUNT(*) FILTER (WHERE status = 'paid')     AS paid_count,
        COUNT(*) FILTER (WHERE status = 'checking') AS checking_count,
        COUNT(*) FILTER (WHERE status = 'sent')     AS sent_count,
        COUNT(*)                                    AS total_count,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days') AS week_count
      FROM orders
    `)
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Server xətası' })
  }
})

module.exports = router
