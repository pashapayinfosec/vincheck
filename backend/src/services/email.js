require('dotenv').config()
const nodemailer = require('nodemailer')
const path = require('path')

let transporter = null

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  }
  return transporter
}

/**
 * Send PDF report to customer via email
 */
const sendPdfToCustomer = async (email, pdfPath, orderInfo) => {
  const t = getTransporter()

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'DM Sans', Arial, sans-serif; background: #f8f8f8; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; }
    .header { background: #0a0a0b; padding: 32px; text-align: center; }
    .logo { font-size: 28px; font-weight: 900; color: #fbbf24; letter-spacing: 4px; }
    .body { padding: 32px; }
    .info-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f0f0f0; }
    .label { color: #64748b; font-size: 14px; }
    .value { color: #111; font-weight: 600; font-size: 14px; }
    .footer { background: #f8f8f8; padding: 20px; text-align: center; color: #94a3b8; font-size: 12px; }
    .badge { display: inline-block; background: #fef3c7; color: #92400e; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">VINCHECK.AZ</div>
      <p style="color:#94a3b8; margin:8px 0 0; font-size:14px;">Avtomobil VIN Yoxlama Xidməti</p>
    </div>
    <div class="body">
      <h2 style="color:#111; margin-top:0;">Salam, ${orderInfo.full_name}!</h2>
      <p style="color:#475569; line-height:1.6;">
        VIN yoxlama hesabatınız hazırdır. Aşağıda sifariş detallarınızı tapa bilərsiniz.
        PDF hesabat bu emailə əlavə edilib.
      </p>
      
      <div style="background:#f8f8f8; border-radius:8px; padding:20px; margin:24px 0;">
        <div class="info-row">
          <span class="label">Sifariş №</span>
          <span class="value">#${orderInfo.id}</span>
        </div>
        <div class="info-row">
          <span class="label">VIN Kodu</span>
          <span class="value" style="font-family:monospace;">${orderInfo.vin}</span>
        </div>
        <div class="info-row">
          <span class="label">Avtomobil</span>
          <span class="value">${orderInfo.car_brand}</span>
        </div>
        <div class="info-row" style="border:none">
          <span class="label">Paket</span>
          <span class="badge">${orderInfo.package === 'premium' ? '⭐ Premium' : 'Standart'}</span>
        </div>
      </div>

      <p style="color:#475569; font-size:14px; line-height:1.6;">
        Hər hansı sualınız varsa, bizimlə əlaqə saxlayın:
        <br>📱 Telegram: <a href="https://t.me/vincheck_az" style="color:#f59e0b;">@vincheck_az</a>
        <br>📧 Email: <a href="mailto:info@vincheck.az" style="color:#f59e0b;">info@vincheck.az</a>
      </p>
    </div>
    <div class="footer">
      © ${new Date().getFullYear()} VINCheck.az — Bütün hüquqlar qorunur
    </div>
  </div>
</body>
</html>
  `

  await t.sendMail({
    from: process.env.EMAIL_FROM || 'VINCheck.az <no-reply@vincheck.az>',
    to: email,
    subject: `VIN Hesabatınız Hazırdır — Sifariş #${orderInfo.id}`,
    html,
    attachments: [
      {
        filename: `VIN-Report-${orderInfo.vin}-${orderInfo.id}.pdf`,
        path: pdfPath,
        contentType: 'application/pdf',
      },
    ],
  })

  console.log(`📧 PDF report sent to ${email}`)
}

/**
 * Send order confirmation email
 */
const sendOrderConfirmation = async (order) => {
  const t = getTransporter()

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif; background:#f8f8f8; padding:20px;">
  <div style="max-width:500px; margin:0 auto; background:#fff; border-radius:12px; overflow:hidden;">
    <div style="background:#0a0a0b; padding:24px; text-align:center;">
      <div style="color:#fbbf24; font-size:24px; font-weight:900; letter-spacing:4px;">VINCHECK.AZ</div>
    </div>
    <div style="padding:28px;">
      <h2 style="color:#111;">Sifarişiniz qəbul edildi!</h2>
      <p style="color:#64748b;">Sifariş №: <strong>#${order.id}</strong></p>
      <p style="color:#64748b;">VIN: <strong style="font-family:monospace">${order.vin}</strong></p>
      <p style="color:#475569; line-height:1.6;">
        VIN yoxlamanız ən qısa zamanda aparılacaq. Hesabat hazır olduqda sizinlə əlaqə saxlanılacaq.
      </p>
    </div>
  </div>
</body>
</html>
  `

  try {
    await t.sendMail({
      from: process.env.EMAIL_FROM || 'VINCheck.az <no-reply@vincheck.az>',
      to: order.email,
      subject: `Sifarişiniz qəbul edildi — #${order.id}`,
      html,
    })
  } catch (err) {
    console.error('Order confirmation email failed:', err.message)
  }
}

module.exports = { sendPdfToCustomer, sendOrderConfirmation }
