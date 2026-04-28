require('dotenv').config()
const TelegramBot = require('node-telegram-bot-api')

let bot = null

const getBot = () => {
  if (!bot && process.env.TELEGRAM_BOT_TOKEN) {
    try {
      bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: false })
      console.log('✅ Telegram bot initialized')
    } catch (err) {
      console.error('❌ Telegram bot init failed:', err.message)
    }
  }
  return bot
}

/**
 * Send new order notification to admin
 */
const notifyNewOrder = async (order) => {
  const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID
  if (!adminChatId) {
    console.warn('⚠️  TELEGRAM_ADMIN_CHAT_ID not set, skipping notification')
    return
  }

  const b = getBot()
  if (!b) return

  const deliveryInfo = order.delivery_method === 'telegram'
    ? `Telegram: @${order.telegram_username || 'göstərilməyib'}`
    : `Email: ${order.email}`

  const message = `
🚗 *YENİ VIN SİFARİŞİ*

*Sifariş №:* #${order.id}
*Paket:* ${order.package === 'premium' ? '⭐ Premium (25 AZN)' : 'Standart (15 AZN)'}

*VIN:* \`${order.vin}\`
*Avtomobil:* ${order.car_brand}

*Müştəri:* ${order.full_name}
*Telefon:* ${order.phone}
*Email:* ${order.email}
*Göndərmə:* ${deliveryInfo}

⏰ ${new Date().toLocaleString('az-AZ', { timeZone: 'Asia/Baku' })}
  `.trim()

  try {
    await b.sendMessage(adminChatId, message, { parse_mode: 'Markdown' })
    console.log(`📨 Admin notified for order #${order.id}`)
  } catch (err) {
    console.error('❌ Telegram notification failed:', err.message)
  }
}

/**
 * Send PDF to customer via Telegram
 */
const sendPdfToCustomer = async (telegramUsername, pdfPath, orderInfo) => {
  const b = getBot()
  if (!b) throw new Error('Telegram bot not initialized')

  // Note: sending by username requires them to have started the bot first
  // In production, store chat_id when user starts the bot
  const caption = `
📄 *VIN Hesabatınız Hazırdır*

*Sifariş №:* #${orderInfo.id}
*VIN:* \`${orderInfo.vin}\`
*Avtomobil:* ${orderInfo.car_brand}

VINCheck.az xidmətindən istifadə etdiyiniz üçün təşəkkür edirik!
  `.trim()

  // Try sending to username (works if user has interacted with bot)
  await b.sendDocument(`@${telegramUsername}`, pdfPath, {
    caption,
    parse_mode: 'Markdown',
  })
}

/**
 * Send status update notification
 */
const notifyStatusUpdate = async (order) => {
  const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID
  if (!adminChatId) return

  const b = getBot()
  if (!b) return

  const statusMap = {
    paid: '💳 Ödəniş alındı',
    checking: '🔍 Yoxlanılır',
    sent: '✅ Göndərildi',
  }

  const statusText = statusMap[order.status]
  if (!statusText) return

  const message = `${statusText}\n\nSifariş #${order.id}\nVIN: ${order.vin}\nMüştəri: ${order.full_name}`

  try {
    await b.sendMessage(adminChatId, message)
  } catch (err) {
    console.error('Telegram status update failed:', err.message)
  }
}

module.exports = { notifyNewOrder, sendPdfToCustomer, notifyStatusUpdate, getBot }
