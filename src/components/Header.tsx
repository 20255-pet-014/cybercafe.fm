import { Headphones } from 'lucide-react'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

export function Header() {
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const sync = () => setOnline(navigator.onLine)
    window.addEventListener('online', sync)
    window.addEventListener('offline', sync)
    return () => { window.removeEventListener('online', sync); window.removeEventListener('offline', sync) }
  }, [])
  return (
    <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 flex items-start justify-between pt-5 sm:pt-8">
      <a href="#" className="group flex items-center gap-3" aria-label="Cybercafe.fm home">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/15 bg-[#121218]/30 text-[#f5e8c8] shadow-lg backdrop-blur-xl"><Headphones size={18} /></span>
        <span><span className="block text-[15px] font-semibold uppercase tracking-[.15em] text-[#f8edda] drop-shadow-md">Cybercafe.fm</span><span className="devanagari mt-1.5 block text-xs text-[#f5e8c8]/65">इंटरनेट की वो पुरानी धुनें</span></span>
      </a>
      <div className="glass flex items-center gap-2 rounded-full px-3.5 py-2.5 text-[11px] text-[#f5e8c8]/80">
        <span className="h-1.5 w-1.5 rounded-full bg-[#e9a23b] shadow-[0_0_8px_rgba(233,162,59,.7)]" />
        <span className="devanagari">{online ? 'आप ऑनलाइन हैं' : 'ऑफलाइन'}</span>
      </div>
    </motion.header>
  )
}
