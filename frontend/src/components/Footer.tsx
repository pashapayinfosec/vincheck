export default function Footer() {
  return (
    <footer className="border-t border-white/5 py-10 px-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-amber-400 rounded flex items-center justify-center">
            <span className="font-display text-black text-xs">V</span>
          </div>
          <span className="font-display text-white text-lg tracking-wider">
            VIN<span className="text-amber-400">CHECK</span>
          </span>
        </div>

        <p className="text-slate-600 text-sm text-center">
          © {new Date().getFullYear()} VINCheck.az — Bütün hüquqlar qorunur
        </p>

        <div className="flex gap-4">
          <a href="#" className="text-slate-600 hover:text-amber-400 text-sm transition-colors">Məxfilik siyasəti</a>
          <a href="#" className="text-slate-600 hover:text-amber-400 text-sm transition-colors">Qaydalar</a>
        </div>
      </div>
    </footer>
  )
}
