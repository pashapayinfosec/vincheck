'use client'
import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'

const STATUS_CONFIG = {
  new:       { label: 'Yeni',        color: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  paid:      { label: 'Ödənilib',    color: 'bg-green-500/20 text-green-400 border-green-500/30' },
  checking:  { label: 'Yoxlanılır',  color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  sent:      { label: 'Göndərilib',  color: 'bg-slate-500/20 text-slate-400 border-slate-500/30' },
}

interface Order {
  id: number
  vin: string
  car_brand: string
  full_name: string
  phone: string
  email: string
  delivery_method: string
  telegram_username: string
  package: string
  status: keyof typeof STATUS_CONFIG
  created_at: string
  pdf_url?: string
}

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Order | null>(null)
  const [token, setToken] = useState('')
  const [authenticated, setAuthenticated] = useState(false)
  const [loginInput, setLoginInput] = useState({ username: '', password: '' })
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [uploadingId, setUploadingId] = useState<number | null>(null)
  const router = useRouter()

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.status === 401) { setAuthenticated(false); return }
      const data = await res.json()
      setOrders(data)
    } catch {
      toast.error('Sifarişlər yüklənmədi')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (authenticated) fetchOrders()
  }, [authenticated, fetchOrders])

  const login = async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginInput),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setToken(data.token)
      setAuthenticated(true)
      toast.success('Xoş gəldiniz!')
    } catch (err: any) {
      toast.error(err.message || 'Giriş xətası')
    }
  }

  const updateStatus = async (id: number, status: string) => {
    try {
      await fetch(`${BACKEND_URL}/api/admin/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      })
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status: status as any } : o))
      if (selected?.id === id) setSelected(prev => prev ? { ...prev, status: status as any } : null)
      toast.success('Status yeniləndi')
    } catch {
      toast.error('Xəta baş verdi')
    }
  }

  const uploadPdf = async (id: number, file: File) => {
    setUploadingId(id)
    const formData = new FormData()
    formData.append('pdf', file)
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/orders/${id}/pdf`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setOrders(prev => prev.map(o => o.id === id ? { ...o, pdf_url: data.pdf_url } : o))
      toast.success('PDF yükləndi və göndərildi!')
    } catch (err: any) {
      toast.error(err.message || 'PDF yükləmə xətası')
    } finally {
      setUploadingId(null)
    }
  }

  const filtered = filterStatus === 'all' ? orders : orders.filter(o => o.status === filterStatus)

  // Login screen
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-amber-400 rounded-xl flex items-center justify-center mx-auto mb-4">
              <span className="font-display text-black text-xl">V</span>
            </div>
            <h1 className="font-display text-3xl text-white">ADMIN PANELİ</h1>
            <p className="text-slate-500 text-sm mt-2">VINCheck.az idarəetmə sistemi</p>
          </div>

          <div className="bg-[#111114] border border-white/5 rounded-2xl p-6 space-y-4">
            <div>
              <label className="block text-slate-400 text-xs uppercase tracking-wider mb-2">İstifadəçi adı</label>
              <input
                type="text"
                value={loginInput.username}
                onChange={e => setLoginInput(p => ({ ...p, username: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && login()}
                className="w-full bg-[#1a1a1f] border border-white/8 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm outline-none focus:border-amber-400/50"
                placeholder="admin"
              />
            </div>
            <div>
              <label className="block text-slate-400 text-xs uppercase tracking-wider mb-2">Şifrə</label>
              <input
                type="password"
                value={loginInput.password}
                onChange={e => setLoginInput(p => ({ ...p, password: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && login()}
                className="w-full bg-[#1a1a1f] border border-white/8 rounded-xl px-4 py-3 text-white placeholder-slate-600 text-sm outline-none focus:border-amber-400/50"
                placeholder="••••••••"
              />
            </div>
            <button
              onClick={login}
              className="w-full bg-amber-400 hover:bg-amber-500 text-black font-bold py-3 rounded-xl transition-colors"
            >
              Daxil ol
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* Header */}
      <div className="bg-[#111114] border-b border-white/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-amber-400 rounded flex items-center justify-center">
              <span className="font-display text-black text-sm">V</span>
            </div>
            <div>
              <h1 className="font-display text-white text-lg">ADMIN PANELİ</h1>
              <p className="text-slate-500 text-xs">{orders.length} sifariş</p>
            </div>
          </div>
          <button
            onClick={() => setAuthenticated(false)}
            className="text-slate-500 hover:text-red-400 text-sm transition-colors"
          >
            Çıxış
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
            <div key={key} className="bg-[#111114] border border-white/5 rounded-xl p-4">
              <div className={`inline-flex px-2 py-1 rounded text-xs border ${cfg.color} mb-2`}>
                {cfg.label}
              </div>
              <div className="font-display text-3xl text-white">
                {orders.filter(o => o.status === key).length}
              </div>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {[{ v: 'all', l: 'Hamısı' }, ...Object.entries(STATUS_CONFIG).map(([k, c]) => ({ v: k, l: c.label }))].map(f => (
            <button
              key={f.v}
              onClick={() => setFilterStatus(f.v)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filterStatus === f.v
                  ? 'bg-amber-400 text-black'
                  : 'bg-[#111114] border border-white/8 text-slate-400 hover:border-white/15'
              }`}
            >
              {f.l}
            </button>
          ))}
        </div>

        {/* Orders table */}
        <div className="bg-[#111114] border border-white/5 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-slate-500">Yüklənir...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-slate-500">Sifariş yoxdur</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5">
                    {['№', 'VIN', 'Müştəri', 'Telefon', 'Paket', 'Metod', 'Status', 'Tarix', 'Əməliyyat'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-slate-500 text-xs uppercase tracking-wider font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(order => (
                    <tr
                      key={order.id}
                      className="border-b border-white/3 hover:bg-white/2 cursor-pointer transition-colors"
                      onClick={() => setSelected(order)}
                    >
                      <td className="px-4 py-3 text-amber-400 font-mono text-sm">#{order.id}</td>
                      <td className="px-4 py-3 font-mono text-white text-sm">{order.vin}</td>
                      <td className="px-4 py-3 text-slate-300 text-sm">{order.full_name}</td>
                      <td className="px-4 py-3 text-slate-400 text-sm">{order.phone}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded font-medium ${order.package === 'premium' ? 'bg-amber-400/20 text-amber-400' : 'bg-slate-500/20 text-slate-400'}`}>
                          {order.package}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-400 text-sm capitalize">{order.delivery_method}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded border ${STATUS_CONFIG[order.status]?.color}`}>
                          {STATUS_CONFIG[order.status]?.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs">
                        {new Date(order.created_at).toLocaleDateString('az-AZ')}
                      </td>
                      <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                        <select
                          value={order.status}
                          onChange={e => updateStatus(order.id, e.target.value)}
                          className="bg-[#1a1a1f] border border-white/8 text-slate-300 text-xs rounded-lg px-2 py-1.5 outline-none cursor-pointer"
                        >
                          {Object.entries(STATUS_CONFIG).map(([k, c]) => (
                            <option key={k} value={k}>{c.label}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6" onClick={() => setSelected(null)}>
          <div className="bg-[#111114] border border-white/10 rounded-2xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl text-white">SİFARİŞ #{selected.id}</h2>
              <button onClick={() => setSelected(null)} className="text-slate-500 hover:text-white">✕</button>
            </div>

            <div className="space-y-3 mb-6">
              {[
                ['VIN', selected.vin],
                ['Avtomobil', selected.car_brand],
                ['Ad Soyad', selected.full_name],
                ['Telefon', selected.phone],
                ['Email', selected.email],
                ['Göndərmə', selected.delivery_method === 'telegram' ? `Telegram: @${selected.telegram_username}` : `Email: ${selected.email}`],
                ['Paket', selected.package],
                ['Tarix', new Date(selected.created_at).toLocaleString('az-AZ')],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-4">
                  <span className="text-slate-500 text-sm w-28 flex-shrink-0">{k}:</span>
                  <span className="text-white text-sm font-mono break-all">{v}</span>
                </div>
              ))}
            </div>

            {/* PDF Upload */}
            <div className="border-t border-white/5 pt-6">
              <p className="text-slate-400 text-sm mb-3">PDF Hesabat Yüklə & Göndər</p>
              <label className={`flex items-center justify-center gap-2 border-2 border-dashed rounded-xl p-6 cursor-pointer transition-all ${uploadingId === selected.id ? 'border-amber-400/50 bg-amber-400/5' : 'border-white/10 hover:border-amber-400/30'}`}>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={e => {
                    const file = e.target.files?.[0]
                    if (file) uploadPdf(selected.id, file)
                  }}
                  disabled={uploadingId === selected.id}
                />
                {uploadingId === selected.id ? (
                  <span className="text-amber-400 text-sm">Yüklənir...</span>
                ) : (
                  <span className="text-slate-400 text-sm">📄 PDF seçin (müştəriyə göndəriləcək)</span>
                )}
              </label>
              {selected.pdf_url && (
                <a href={`${BACKEND_URL}${selected.pdf_url}`} target="_blank" className="block mt-3 text-amber-400 text-sm hover:underline">
                  ✓ PDF yüklənib — bax
                </a>
              )}
            </div>

            {/* Status update */}
            <div className="mt-4 flex gap-2 flex-wrap">
              {Object.entries(STATUS_CONFIG).map(([k, c]) => (
                <button
                  key={k}
                  onClick={() => updateStatus(selected.id, k)}
                  className={`text-xs px-3 py-2 rounded-lg border transition-all ${
                    selected.status === k ? c.color : 'border-white/8 text-slate-500 hover:border-white/20'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
