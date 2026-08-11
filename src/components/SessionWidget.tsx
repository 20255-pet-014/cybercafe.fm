import { useEffect, useState } from 'react'
import { readStorage, STORAGE_KEYS, writeStorage } from '../lib/storage'

const SESSION_SECONDS = 60 * 60
export function SessionWidget() {
  const [start] = useState(() => { const stored = readStorage<number>(STORAGE_KEYS.sessionStart, 0); const value = stored || Date.now(); if (!stored) writeStorage(STORAGE_KEYS.sessionStart, value); return value })
  const [elapsed, setElapsed] = useState(() => Math.floor((Date.now() - start) / 1000))
  useEffect(() => { const timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000); return () => window.clearInterval(timer) }, [start])
  const remaining = Math.max(0, SESSION_SECONDS - elapsed)
  const stamp = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`
  const balance = Math.max(0, 20 * remaining / SESSION_SECONDS).toFixed(0)
  return <div className="glass mb-1 hidden rounded-2xl px-4 py-3 sm:block"><div className="flex items-center justify-between gap-5 font-mono text-[8px] uppercase tracking-[.18em] text-[#f5e8c8]/40"><span>Session 04</span><span className="flex items-center gap-1.5 tracking-[.08em]"><i className="session-led h-1.5 w-1.5 rounded-full bg-[#e9a23b]" /> Connected</span></div><div className="mt-1 font-mono text-sm text-[#fff2d7]">{stamp} <span className="devanagari text-[10px] text-[#f5e8c8]/50">बाकी</span></div><div className="mt-1.5 border-t border-white/10 pt-1.5 font-mono text-[9px] text-[#e9a23b]/80">₹{balance} balance</div></div>
}
