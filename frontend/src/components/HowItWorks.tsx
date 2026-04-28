'use client'

const steps = [
  {
    num: '01',
    icon: '⌨️',
    title: 'Formu doldurun',
    desc: 'VIN kodu, avtomobil markası, adınız, telefon və email məlumatlarını daxil edin.',
  },
  {
    num: '02',
    icon: '💳',
    title: 'Ödəniş edin',
    desc: 'Təhlükəsiz ödəniş sistemi vasitəsilə xidmət haqqını ödəyin.',
  },
  {
    num: '03',
    icon: '🔍',
    title: 'Yoxlama aparılır',
    desc: 'Mütəxəssislərimiz VIN kodunuzu beynəlxalq bazalarda ətraflı yoxlayır.',
  },
  {
    num: '04',
    icon: '📄',
    title: 'PDF hesabat',
    desc: 'Hazır hesabat email və ya Telegram vasitəsilə sizə göndərilir.',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-16">
          <p className="text-amber-400 text-xs uppercase tracking-[0.3em] font-medium mb-4">Proses</p>
          <h2 className="font-display text-5xl md:text-6xl text-white">
            NECƏ İŞLƏYİR
          </h2>
        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <div
              key={step.num}
              className="group relative bg-[#111114] border border-white/5 hover:border-amber-400/30 rounded-2xl p-6 transition-all duration-300 hover:bg-[#1a1a1f]"
            >
              {/* Connector line */}
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-10 left-full w-6 h-px bg-amber-400/20 z-10" />
              )}

              <div className="text-amber-400/30 font-display text-5xl mb-4 group-hover:text-amber-400/50 transition-colors duration-300">
                {step.num}
              </div>

              <div className="text-3xl mb-4">{step.icon}</div>

              <h3 className="text-white font-semibold text-lg mb-2">{step.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>

              {/* Hover accent */}
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-400 to-amber-600 rounded-b-2xl scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            </div>
          ))}
        </div>

        {/* What's included */}
        <div className="mt-16 bg-[#111114] border border-white/5 rounded-2xl p-8 md:p-12">
          <h3 className="font-display text-3xl text-white mb-8">HESABATDA NƏ OLUR?</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              'Avtomobilin tam tarixi',
              'Qəza/zədə qeydləri',
              'Millimetraj məlumatı',
              'Sahiblik tarixi',
              'Texniki baxış qeydləri',
              'İdxal/İxrac məlumatı',
              'Lien & borç məlumatı',
              'Açar sayı',
              'Rəng tarixi',
            ].map(item => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-amber-400/20 flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-slate-300 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
