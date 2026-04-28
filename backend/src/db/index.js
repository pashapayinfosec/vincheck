const { Pool } = require('pg')
require('dotenv').config()

const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        database: process.env.DB_NAME || 'vincheck_db',
        user: process.env.DB_USER || 'vincheck_user',
        password: process.env.DB_PASSWORD,
      }
)

pool.on('error', (err) => {
  console.error('Database pool error:', err)
})

const query = async (text, params) => {
  const start = Date.now()
  const res = await pool.query(text, params)
  const duration = Date.now() - start
  if (process.env.NODE_ENV !== 'production') {
    console.log('Query executed', { text: text.substring(0, 80), duration, rows: res.rowCount })
  }
  return res
}

module.exports = { query, pool }
