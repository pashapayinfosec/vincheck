'use client'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense } from 'react'

function SuccessContent() {
  const params = useSearchParams()
  const orderId = params.get('order')

  return (
    <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center px-6">
      <div className="text-center max-w-md mx-auto">
        {/* Icon */}
        <div className="w-20 h-20 bg-amber-400/20 border border-amber-400/30 rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse-amber">
          <svg className="w-10 h-10 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="font-display text-5xl text-white mb-4">SİFARİŞ ALINDI</h1>

        {orderId && (
          <div className="bg-[#111114] border border-white/5 rounded-xl px-6 py-3 mb-6 inline-block">
            <span className="text-slate-500 text-sm">Sifariş №: </span>
            <span className="text-amber-400 font-mono font-bold">#{orderId}</span>
          </div>
        )}

        <p className="text-slate-400 text-lg leading-relaxed mb-8">
          Sifarişiniz uğurla qəbul edildi. VIN yoxlamanız aparılır. Hesabat hazır olduqdan sonra sizinlə əlaqə saxlanılacaq.
        </p>

        <div className="bg-[#111114] border border-white/5 rounded-xl p-6 mb-8 text-left space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
            <span className="text-slate-300 text-sm">Sifarişiniz qeydə alındı</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-slate-600 rounded-full" />
            <span className="text-slate-500 text-sm">VIN yoxlanılır (24 saat ərzində)</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-slate-600 rounded-full" />
            <span className="text-slate-500 text-sm">PDF hesabat göndərilir</span>
          </div>
        </div>

        <Link
          href="/"
          className="inline-block border border-white/10 hover:border-amber-400/40 text-slate-300 hover:text-amber-400 font-medium px-8 py-3 rounded-xl transition-all duration-200"
        >
          ← Əsas səhifəyə qayıt
        </Link>
      </div>
    </div>
  )
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0a0a0b]" />}>
      <SuccessContent />
    </Suspense>
  )
}
