'use client'

export default function Contact() {
  return (
    <section id="contact" className="py-24 px-6 bg-[#0d0d10]">
      <div className="max-w-5xl mx-auto">
        <div className="mb-12">
          <p className="text-amber-400 text-xs uppercase tracking-[0.3em] font-medium mb-4">Əlaqə</p>
          <h2 className="font-display text-5xl md:text-6xl text-white">ƏLAQƏ</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: '📱',
              title: 'Telegram',
              value: '@vincheck_az',
              link: 'https://t.me/vincheck_az',
              desc: 'Sual vermək üçün yazın',
            },
            {
              icon: '📧',
              title: 'Email',
              value: 'info@vincheck.az',
              link: 'mailto:info@vincheck.az',
              desc: 'Ətraflı müraciətlər üçün',
            },
            {
              icon: '📞',
              title: 'Telefon',
              value: '+994 50 000 00 00',
              link: 'tel:+994500000000',
              desc: 'İş günləri 09:00–18:00',
            },
          ].map(c => (
            <a
              key={c.title}
              href={c.link}
              className="group bg-[#111114] border border-white/5 hover:border-amber-400/30 rounded-2xl p-6 transition-all duration-300 block"
            >
              <div className="text-4xl mb-4">{c.icon}</div>
              <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">{c.title}</div>
              <div className="text-white font-semibold text-lg group-hover:text-amber-400 transition-colors">{c.value}</div>
              <div className="text-slate-600 text-sm mt-1">{c.desc}</div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
