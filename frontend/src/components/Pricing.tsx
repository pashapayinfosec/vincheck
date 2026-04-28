'use client'

const plans = [
  {
    name: 'Standart',
    price: '15',
    currency: 'AZN',
    desc: 'Əsas yoxlama paketi',
    features: [
      'VIN dekodlaşdırma',
      'Qəza tarixi',
      'Millimetraj yoxlama',
      'Sahiblik tarixi',
      'Email ilə göndərmə',
    ],
    cta: 'Sifariş et',
    highlight: false,
  },
  {
    name: 'Premium',
    price: '25',
    currency: 'AZN',
    desc: 'Tam hərtərəfli hesabat',
    features: [
      'Standart paketin hər şeyi',
      'Texniki baxış qeydləri',
      'Lien & borç yoxlama',
      'İdxal/İxrac məlumatı',
      'Rəng tarixi',
      'Telegram ilə göndərmə',
      'Prioritet hazırlıq',
    ],
    cta: 'Premium Sifariş et',
    highlight: true,
  },
]

export default function Pricing() {
  return (
    <section id="pricing" className="py-24 px-6 bg-[#0d0d10]">
      <div className="max-w-5xl mx-auto">
        <div className="mb-16 text-center">
          <p className="text-amber-400 text-xs uppercase tracking-[0.3em] font-medium mb-4">Qiymətlər</p>
          <h2 className="font-display text-5xl md:text-6xl text-white mb-4">PAKETLƏR</h2>
          <p className="text-slate-500">Ehtiyacınıza uyğun paketi seçin</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {plans.map(plan => (
            <div
              key={plan.name}
              className={`relative rounded-2xl p-8 transition-all duration-300 ${
                plan.highlight
                  ? 'bg-amber-400 text-black'
                  : 'bg-[#111114] border border-white/5 hover:border-white/10 text-white'
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-black text-amber-400 text-xs font-bold px-4 py-1 rounded-full uppercase tracking-widest">
                  Tövsiyə edilir
                </div>
              )}

              <div className="mb-6">
                <p className={`text-sm font-medium mb-1 ${plan.highlight ? 'text-black/60' : 'text-slate-500'}`}>
                  {plan.name}
                </p>
                <div className="flex items-end gap-1">
                  <span className={`font-display text-6xl ${plan.highlight ? 'text-black' : 'text-white'}`}>
                    {plan.price}
                  </span>
                  <span className={`text-lg pb-2 font-medium ${plan.highlight ? 'text-black/60' : 'text-slate-500'}`}>
                    {plan.currency}
                  </span>
                </div>
                <p className={`text-sm mt-1 ${plan.highlight ? 'text-black/60' : 'text-slate-500'}`}>
                  {plan.desc}
                </p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map(f => (
                  <li key={f} className="flex items-center gap-3 text-sm">
                    <svg className={`w-4 h-4 flex-shrink-0 ${plan.highlight ? 'text-black' : 'text-amber-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className={plan.highlight ? 'text-black/80' : 'text-slate-300'}>{f}</span>
                  </li>
                ))}
              </ul>

              <a
                href="#order"
                className={`block text-center font-semibold py-3 rounded-xl transition-all duration-200 ${
                  plan.highlight
                    ? 'bg-black text-amber-400 hover:bg-black/80'
                    : 'bg-amber-400/10 border border-amber-400/20 text-amber-400 hover:bg-amber-400/20'
                }`}
              >
                {plan.cta}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
