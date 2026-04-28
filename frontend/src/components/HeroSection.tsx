'use client'
import { useEffect, useRef } from 'react'

export default function HeroSection() {
  const vinRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const chars = 'ABCDEFGHJKLMNPRSTUVWXYZ1234567890'
    let interval: NodeJS.Timeout

    if (vinRef.current) {
      const spans = vinRef.current.querySelectorAll('.vin-char')
      let i = 0
      interval = setInterval(() => {
        spans.forEach((span, idx) => {
          if (idx <= i) return
          span.textContent = chars[Math.floor(Math.random() * chars.length)]
        })
        i++
        if (i >= spans.length) clearInterval(interval)
      }, 80)
    }
    return () => clearInterval(interval)
  }, [])

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden">
      {/* Background grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(251,191,36,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(251,191,36,0.5) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Radial glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-amber-400/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-amber-400/10 border border-amber-400/20 text-amber-400 text-xs font-medium px-4 py-2 rounded-full mb-8 animate-fade-in">
          <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
          Azərbaycanda VIN yoxlama xidməti
        </div>

        {/* Title */}
        <h1 className="font-display text-6xl md:text-8xl lg:text-9xl text-white leading-none mb-6 animate-fade-up opacity-0-init" style={{ animationFillMode: 'forwards' }}>
          AVTO<span className="text-amber-400">VIN</span>
          <br />
          <span className="text-slate-500">YOXLAMA</span>
        </h1>

        {/* Animated VIN display */}
        <div className="vin-scanner bg-[#111114] border border-white/10 rounded-xl p-6 mb-8 mx-auto max-w-lg animate-fade-up opacity-0-init stagger-2" style={{ animationFillMode: 'forwards' }}>
          <p className="text-xs text-slate-500 mb-3 uppercase tracking-widest">Nümunə VIN kodu</p>
          <div ref={vinRef} className="flex justify-center gap-1 md:gap-2">
            {['1', 'H', 'G', 'C', 'M', '8', '2', '6', '3', '3', 'A', '0', '0', '4', '3', '2', '9'].map((char, i) => (
              <span
                key={i}
                className="vin-char font-display text-xl md:text-2xl text-amber-400 w-6 text-center"
              >
                {char}
              </span>
            ))}
          </div>
        </div>

        {/* Subtitle */}
        <p className="text-slate-400 text-lg md:text-xl max-w-xl mx-auto leading-relaxed mb-10 animate-fade-up opacity-0-init stagger-3" style={{ animationFillMode: 'forwards' }}>
          Avtomobilin VIN kodunu daxil edin, sifariş yaradın və detallı PDF hesabatı əldə edin.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up opacity-0-init stagger-4" style={{ animationFillMode: 'forwards' }}>
          <a
            href="#order"
            className="bg-amber-400 hover:bg-amber-500 text-black font-semibold px-8 py-4 rounded-lg text-base transition-all duration-200 animate-pulse-amber"
          >
            İndi Sifariş Et →
          </a>
          <a
            href="#how-it-works"
            className="border border-white/15 hover:border-amber-400/40 text-slate-300 hover:text-amber-400 font-medium px-8 py-4 rounded-lg text-base transition-all duration-200"
          >
            Necə işləyir?
          </a>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 mt-16 pt-12 border-t border-white/5 animate-fade-up opacity-0-init stagger-5" style={{ animationFillMode: 'forwards' }}>
          {[
            { num: '500+', label: 'Yoxlanmış VIN' },
            { num: '24s', label: 'Orta sifariş müddəti' },
            { num: '100%', label: 'Müştəri məmnuniyyəti' },
          ].map(s => (
            <div key={s.label}>
              <div className="font-display text-3xl md:text-4xl text-amber-400">{s.num}</div>
              <div className="text-slate-500 text-sm mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
        <div className="w-px h-10 bg-gradient-to-b from-transparent to-amber-400/60" />
        <div className="w-1 h-1 bg-amber-400 rounded-full" />
      </div>
    </section>
  )
}
