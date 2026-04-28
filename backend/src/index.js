require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')

const app = express()
const PORT = process.env.PORT || 5000

// ===== MIDDLEWARE =====
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://localhost:3000',
    'https://vincheck.az',
    'https://www.vincheck.az',
  ],
  credentials: true,
}))

// Raw body for Stripe webhooks (must be before express.json)
app.use('/api/orders/webhook', express.raw({ type: 'application/json' }))

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// ===== STATIC FILE SERVING =====
const uploadDir = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads')
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })
app.use('/uploads', express.static(uploadDir))

// ===== ROUTES =====
app.use('/api/orders', require('./routes/orders'))
app.use('/api/admin', require('./routes/admin'))

// ===== HEALTH CHECK =====
app.get('/health', async (req, res) => {
  try {
    const { query } = require('./db')
    await query('SELECT 1')
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      db: 'connected',
    })
  } catch {
    res.status(503).json({ status: 'error', db: 'disconnected' })
  }
})

app.get('/', (req, res) => {
  res.json({
    name: 'VINCheck.az API',
    version: '1.0.0',
    endpoints: [
      'POST /api/orders',
      'GET  /api/orders/:id/status',
      'POST /api/orders/webhook',
      'POST /api/admin/login',
      'GET  /api/admin/orders',
      'GET  /api/admin/orders/:id',
      'PATCH /api/admin/orders/:id/status',
      'POST /api/admin/orders/:id/pdf',
      'GET  /api/admin/stats',
    ],
  })
})

// ===== 404 handler =====
app.use((req, res) => {
  res.status(404).json({ error: 'Route tapılmadı' })
})

// ===== Error handler =====
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err)
  res.status(err.status || 500).json({
    error: process.env.NODE_ENV === 'production' ? 'Server xətası' : err.message,
  })
})

// ===== START =====
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════╗
║   VINCheck.az Backend API          ║
║   Port: ${PORT}                        ║
║   Mode: ${process.env.NODE_ENV || 'development'}               ║
╚════════════════════════════════════╝
  `)
})

module.exports = app
