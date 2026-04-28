require('dotenv').config()
const { query } = require('./index')

async function migrate() {
  console.log('🔄 Running database migrations...')

  // Orders table
  await query(`
    CREATE TABLE IF NOT EXISTS orders (
      id          SERIAL PRIMARY KEY,
      vin         VARCHAR(17) NOT NULL,
      car_brand   VARCHAR(200) NOT NULL,
      full_name   VARCHAR(200) NOT NULL,
      phone       VARCHAR(50) NOT NULL,
      email       VARCHAR(200) NOT NULL,
      delivery_method VARCHAR(20) NOT NULL DEFAULT 'email',
      telegram_username VARCHAR(100),
      package     VARCHAR(20) NOT NULL DEFAULT 'standard',
      status      VARCHAR(30) NOT NULL DEFAULT 'new',
      payment_id  VARCHAR(200),
      payment_status VARCHAR(50) DEFAULT 'pending',
      pdf_url     VARCHAR(500),
      notes       TEXT,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `)

  // Status update trigger
  await query(`
    CREATE OR REPLACE FUNCTION update_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql
  `)

  await query(`
    DROP TRIGGER IF EXISTS orders_updated_at ON orders;
    CREATE TRIGGER orders_updated_at
      BEFORE UPDATE ON orders
      FOR EACH ROW EXECUTE FUNCTION update_updated_at()
  `)

  // Indexes
  await query(`CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status)`)
  await query(`CREATE INDEX IF NOT EXISTS idx_orders_vin ON orders(vin)`)
  await query(`CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email)`)
  await query(`CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC)`)

  console.log('✅ Migrations completed successfully!')
  process.exit(0)
}

migrate().catch(err => {
  console.error('❌ Migration failed:', err)
  process.exit(1)
})
