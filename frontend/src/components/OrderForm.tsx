'use client'
import { useState } from 'react'
import toast from 'react-hot-toast'

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'

interface FormData {
  vin: string
  car_brand: string
  full_name: string
  phone: string
  email: string
  delivery_method: 'email' | 'telegram'
  package: 'standard' | 'premium'
  telegram_username: string
}

export default function OrderForm() {
  const [form, setForm] = useState<FormData>({
    vin: '',
    car_brand: '',
    full_name: '',
    phone: '',
    email: '',
    delivery_method: 'email',
    package: 'premium',
    telegram_username: '',
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Partial<FormData>>({})

  const validate = () => {
    const e: Partial<FormData> = {}
    if (!form.vin || form.vin.length !== 17) e.vin = 'VIN kodu 17 simvoldan ibarət olmalıdır'
    if (!form.car_brand) e.car_brand = 'Avtomobil markası daxil edin'
    if (!form.full_name) e.full_name = 'Adınızı daxil edin'
    if (!form.phone || form.phone.length < 9) e.phone = 'Düzgün telefon nömrəsi daxil edin'
    if (!form.email || !form.email.includes('@')) e.email = 'Düzgün email daxil edin'
    if (form.delivery_method === 'telegram' && !form.telegram_username) {
      e.telegram_username = 'Telegram istifadəçi adını daxil edin'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) {
      toast.error('Zəhmət olmasa bütün məlumatları düzgün daxil edin')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`${BACKEND_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error || 'Xəta baş verdi')

      // Redirect to payment
      if (data.payment_url) {
        window.location.href = data.payment_url
      } else {
        toast.success('Sifarişiniz qeydə alındı!')
        window.location.href = `/success?order=${data.order_id}`
      }
    } catch (err: any) {
      toast.error(err.message || 'Server xətası baş verdi')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = (field: keyof FormData) =>
    `w-full bg-[#1a1a1f] border ${
      errors[field] ? 'border-red-500/50' : 'border-white/8 focus:border-amber-400/50'
    } rounded-xl px-4 py-3.5 text-white placeholder-slate-600 text-sm outline-none transition-all duration-200 focus:bg-[#1f1f26]`

  return (
    <section id="order" className="py-24 px-6">
      <div className="max-w-2xl mx-auto">
        <div className="mb-12">
          <p className="text-amber-400 text-xs uppercase tracking-[0.3em] font-medium mb-4">Sifariş</p>
          <h2 className="font-display text-5xl md:text-6xl text-white mb-4">SİFARİŞ ET</h2>
          <p className="text-slate-500">VIN kodunuzu daxil edin, hesabatınızı alın</p>
        </div>

        <div className="bg-[#111114] border border-white/5 rounded-2xl p-6 md:p-8 space-y-5">

          {/* Package selection */}
          <div>
            <label className="block text-slate-400 text-xs uppercase tracking-wider mb-3">Paket seçin</label>
            <div className="grid grid-cols-2 gap-3">
              {(['standard', 'premium'] as const).map(pkg => (
                <button
                  key={pkg}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, package: pkg }))}
                  className={`p-4 rounded-xl border text-left transition-all duration-200 ${
                    form.package === pkg
                      ? 'border-amber-400/50 bg-amber-400/10'
                      : 'border-white/8 hover:border-white/15'
                  }`}
                >
                  <div className="font-semibold text-white capitalize text-sm mb-1">
                    {pkg === 'standard' ? 'Standart' : 'Premium'}
                  </div>
                  <div className="text-amber-400 font-display text-2xl">
                    {pkg === 'standard' ? '15' : '25'} <span className="text-base">AZN</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* VIN */}
          <div>
            <label className="block text-slate-400 text-xs uppercase tracking-wider mb-2">VIN Kodu *</label>
            <input
              type="text"
              placeholder="1HGCM82633A004329"
              maxLength={17}
              value={form.vin}
              onChange={e => setForm(f => ({ ...f, vin: e.target.value.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '') }))}
              className={`${inputClass('vin')} font-mono tracking-widest uppercase`}
            />
            <div className="flex justify-between mt-1">
              {errors.vin && <p className="text-red-400 text-xs">{errors.vin}</p>}
              <p className="text-slate-600 text-xs ml-auto">{form.vin.length}/17</p>
            </div>
          </div>

          {/* Car brand */}
          <div>
            <label className="block text-slate-400 text-xs uppercase tracking-wider mb-2">Avtomobil Markası/Modeli *</label>
            <input
              type="text"
              placeholder="Toyota Camry 2019"
              value={form.car_brand}
              onChange={e => setForm(f => ({ ...f, car_brand: e.target.value }))}
              className={inputClass('car_brand')}
            />
            {errors.car_brand && <p className="text-red-400 text-xs mt-1">{errors.car_brand}</p>}
          </div>

          {/* Name & Phone */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 text-xs uppercase tracking-wider mb-2">Ad Soyad *</label>
              <input
                type="text"
                placeholder="Əli Həsənov"
                value={form.full_name}
                onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                className={inputClass('full_name')}
              />
              {errors.full_name && <p className="text-red-400 text-xs mt-1">{errors.full_name}</p>}
            </div>
            <div>
              <label className="block text-slate-400 text-xs uppercase tracking-wider mb-2">Telefon *</label>
              <input
                type="tel"
                placeholder="+994 50 123 45 67"
                value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                className={inputClass('phone')}
              />
              {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-slate-400 text-xs uppercase tracking-wider mb-2">Email *</label>
            <input
              type="email"
              placeholder="ali@example.com"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className={inputClass('email')}
            />
            {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
          </div>

          {/* Delivery method */}
          <div>
            <label className="block text-slate-400 text-xs uppercase tracking-wider mb-3">Hesabatı necə almaq istəyirsiniz? *</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'email', label: '📧 Email', desc: 'Email ünvanınıza göndərilir' },
                { value: 'telegram', label: '✈️ Telegram', desc: 'Telegram hesabınıza göndərilir' },
              ].map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, delivery_method: opt.value as any }))}
                  className={`p-4 rounded-xl border text-left transition-all duration-200 ${
                    form.delivery_method === opt.value
                      ? 'border-amber-400/50 bg-amber-400/10'
                      : 'border-white/8 hover:border-white/15'
                  }`}
                >
                  <div className="font-medium text-white text-sm">{opt.label}</div>
                  <div className="text-slate-500 text-xs mt-1">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Telegram username */}
          {form.delivery_method === 'telegram' && (
            <div>
              <label className="block text-slate-400 text-xs uppercase tracking-wider mb-2">Telegram istifadəçi adı *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">@</span>
                <input
                  type="text"
                  placeholder="username"
                  value={form.telegram_username}
                  onChange={e => setForm(f => ({ ...f, telegram_username: e.target.value.replace('@', '') }))}
                  className={`${inputClass('telegram_username')} pl-8`}
                />
              </div>
              {errors.telegram_username && <p className="text-red-400 text-xs mt-1">{errors.telegram_username}</p>}
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-amber-400 hover:bg-amber-500 disabled:bg-amber-400/50 text-black font-bold py-4 rounded-xl text-base transition-all duration-200 mt-4 animate-pulse-amber"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Göndərilir...
              </span>
            ) : `Sifariş Et — ${form.package === 'standard' ? '15' : '25'} AZN →`}
          </button>

          <p className="text-slate-600 text-xs text-center">
            🔒 Məlumatlarınız şifrəli şəkildə ötürülür. Ödəniş 100% təhlükəsizdir.
          </p>
        </div>
      </div>
    </section>
  )
}
