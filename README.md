# 🚗 VINCheck.az — Avtomobil VIN Yoxlama Platforması

VIN kodu yoxlama xidməti üçün tam işlək web platforması.  
**Next.js** (frontend) + **Node.js/Express** (backend) + **PostgreSQL** (verilənlər bazası).

---

## 📁 Layihə Strukturu

```
vincheck/
├── frontend/           # Next.js 14 — İstifadəçi interfeysi
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx          # Əsas səhifə
│   │   │   ├── success/          # Ödəniş uğurlu səhifəsi
│   │   │   └── admin/            # Admin paneli
│   │   └── components/
│   │       ├── Navbar.tsx
│   │       ├── HeroSection.tsx
│   │       ├── HowItWorks.tsx
│   │       ├── Pricing.tsx
│   │       ├── OrderForm.tsx
│   │       ├── Contact.tsx
│   │       └── Footer.tsx
├── backend/            # Express.js API
│   ├── src/
│   │   ├── index.js              # Server giriş nöqtəsi
│   │   ├── db/
│   │   │   ├── index.js          # PostgreSQL bağlantısı
│   │   │   └── migrate.js        # Cədvəl yaradılması
│   │   ├── routes/
│   │   │   ├── orders.js         # Sifariş API-ları
│   │   │   └── admin.js          # Admin API-ları
│   │   ├── middleware/
│   │   │   └── auth.js           # JWT auth
│   │   └── services/
│   │       ├── telegram.js       # Telegram bot
│   │       ├── email.js          # Email (Nodemailer)
│   │       └── payment.js        # Ödəniş sistemi
└── docker-compose.yml
```

---

## 🚀 Başlanğıc (Development)

### Tələblər
- Node.js 18+
- PostgreSQL 14+
- npm və ya yarn

### 1. Layihəni klonlayın
```bash
git clone https://github.com/yourusername/vincheck.git
cd vincheck
```

### 2. Backend quraşdırın
```bash
cd backend
npm install
cp .env .env.local
# .env.local faylını redaktə edin (aşağıya baxın)
```

### 3. Verilənlər bazasını yaradın
```bash
# PostgreSQL-ə daxil olun
psql -U postgres

CREATE DATABASE vincheck_db;
CREATE USER vincheck_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE vincheck_db TO vincheck_user;
\q

# Cədvəlləri yaradın
node src/db/migrate.js
```

### 4. Frontend quraşdırın
```bash
cd ../frontend
npm install
cp .env.local .env.local.backup
# .env.local faylını yeniləyin
```

### 5. İşə salın
```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Sayt: **http://localhost:3000**  
API:  **http://localhost:5000**  
Admin: **http://localhost:3000/admin**

---

## ⚙️ Mühit Dəyişənləri (.env)

### Backend `.env`

```env
# Server
PORT=5000
FRONTEND_URL=https://vincheck.az

# Database
DATABASE_URL=postgresql://vincheck_user:password@localhost:5432/vincheck_db

# Admin
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_secure_password
JWT_SECRET=your_random_secret_minimum_32_chars

# Telegram Bot
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNO...    # @BotFather-dan alın
TELEGRAM_ADMIN_CHAT_ID=123456789                   # @userinfobot ilə tapın

# Email (Gmail)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx                      # App Password (2FA aktivdir)
EMAIL_FROM=VINCheck.az <no-reply@vincheck.az>

# Ödəniş
PAYMENT_PROVIDER=stripe    # stripe | mock
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_SUCCESS_URL=https://vincheck.az/success
STRIPE_CANCEL_URL=https://vincheck.az/#order
```

### Frontend `.env.local`
```env
NEXT_PUBLIC_BACKEND_URL=https://api.vincheck.az
```

---

## 🤖 Telegram Bot Quraşdırılması

1. **@BotFather** ilə yeni bot yaradın: `/newbot`
2. Token-i `.env`-ə əlavə edin: `TELEGRAM_BOT_TOKEN=...`
3. Admin chat ID-ni tapın:
   - Bota bir mesaj göndərin
   - Bu URL-i açın: `https://api.telegram.org/bot<TOKEN>/getUpdates`
   - `chat.id` dəyərini götürün
4. `TELEGRAM_ADMIN_CHAT_ID=...` əlavə edin

---

## 💳 Ödəniş Sistemi

### Stripe (Test rejimi)
```bash
# Stripe CLI install
stripe listen --forward-to localhost:5000/api/orders/webhook
```
Test kart nömrəsi: `4242 4242 4242 4242`

### Yerli ödəniş provayderləri (Azərbaycan)
- **Kapital Bank** — `payment.js` faylında `createPaymentSession` funksiyasını dəyişdirin
- **PASHA Bank** — eyni şəkildə
- **eManat** — API sənədlərini istifadə edin

### Development (ödənişsiz test)
```env
PAYMENT_PROVIDER=mock
```
Bu rejimdə ödəniş xərci olmadan birbaşa `/success` səhifəsinə yönləndirilir.

---

## 🐳 Docker ilə İşə Salmaq

```bash
# .env faylını yaradın
cp backend/.env .env

# Docker Compose ilə başladın
docker-compose up -d

# Migrate et
docker-compose exec backend node src/db/migrate.js

# Logları izləyin
docker-compose logs -f
```

---

## 📊 Admin Paneli

**URL:** `http://localhost:3000/admin`  
**Giriş:** `.env`-dəki `ADMIN_USERNAME` / `ADMIN_PASSWORD`

### Funksionallıq:
- 📋 Bütün sifarişlərə baxmaq
- 🔄 Sifariş statusunu dəyişmək
- 📄 PDF yükləyib müştəriyə göndərmək
- 📊 Statistikalar

### Sifariş Statusları:
| Status | Açıqlama |
|--------|----------|
| `new` | Yeni sifariş |
| `paid` | Ödəniş qəbul edilib |
| `checking` | VIN yoxlanılır |
| `sent` | Hesabat göndərilib |

---

## 🌐 API Sənədləri

### Public Endpoints

```
POST /api/orders
Body: { vin, car_brand, full_name, phone, email, delivery_method, telegram_username?, package }
Response: { order_id, payment_url }

GET /api/orders/:id/status
Response: { id, status, vin, created_at }

POST /api/orders/webhook (Stripe)
```

### Admin Endpoints (Bearer Token tələb olunur)

```
POST   /api/admin/login
GET    /api/admin/orders?status=new&limit=100
GET    /api/admin/orders/:id
PATCH  /api/admin/orders/:id/status   { status: 'paid' }
PATCH  /api/admin/orders/:id/notes    { notes: '...' }
POST   /api/admin/orders/:id/pdf      (multipart/form-data, field: pdf)
GET    /api/admin/stats
```

---

## 🔒 Təhlükəsizlik

- JWT authentication admin panel üçün
- CORS yalnız domeninizə icazə verir
- SQL injection qorunması (parameterized queries)
- PDF upload tipi yoxlanması
- Rate limiting (production üçün express-rate-limit əlavə edin)

---

## 📞 Dəstək

Hər hansı sual üçün: **info@vincheck.az**
