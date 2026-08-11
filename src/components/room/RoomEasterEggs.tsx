import { useEffect, useState } from 'react'
import { Coffee, Lightbulb, Monitor, Router, Save, X } from 'lucide-react'
import { STORAGE_KEYS } from '../../lib/storage'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { InteractiveObject } from './InteractiveObject'

const crtModes = ['normal', 'scanlines', 'soft-green', 'low-contrast'] as const
const lightModes = ['warm', 'cool', 'dim'] as const

export function RoomEasterEggs() {
  const [toast, setToast] = useState('')
  const [prices, setPrices] = useState(false)
  const [steaming, setSteaming] = useState(false)
  const [routerBlink, setRouterBlink] = useState(false)
  const [crtMode, setCrtMode] = useLocalStorage<(typeof crtModes)[number]>(STORAGE_KEYS.crtMode, 'normal')
  const [roomLight, setRoomLight] = useLocalStorage<(typeof lightModes)[number]>(STORAGE_KEYS.roomLight, 'warm')
  useEffect(() => { document.documentElement.dataset.crtMode = crtMode; document.documentElement.dataset.roomLight = roomLight }, [crtMode, roomLight])
  const flash = (copy: string) => { setToast(copy); window.setTimeout(() => setToast(''), 2200) }
  const cycleCrt = () => { const next = crtModes[(crtModes.indexOf(crtMode) + 1) % crtModes.length]; setCrtMode(next); flash(`SCREEN: ${next.toUpperCase()}`) }
  const chai = () => { setSteaming(true); flash('कटिंग चहा + एक गाणं?'); window.setTimeout(() => setSteaming(false), 2600) }
  const router = () => { setRouterBlink(true); flash('LAN connected.'); window.setTimeout(() => setRouterBlink(false), 1200) }
  const light = () => { const next = lightModes[(lightModes.indexOf(roomLight) + 1) % lightModes.length]; setRoomLight(next); flash(`LIGHT: ${next.toUpperCase()}`) }
  return <div className="pointer-events-none fixed inset-0 z-[5]"><InteractiveObject label="Old monitor" className="left-[67%] top-[35%] hidden sm:block" onActivate={cycleCrt}><Monitor size={15}/></InteractiveObject><InteractiveObject label="Floppy disk" className="left-[21%] top-[57%] hidden lg:block" onActivate={() => flash('1.44 MB. पुरेसं होतं.')}><Save size={14}/></InteractiveObject><InteractiveObject label="Cutting chai" className={`left-[82%] top-[63%] ${steaming ? 'is-steaming' : ''}`} onActivate={chai}><Coffee size={15}/><i className="chai-steam"/></InteractiveObject><InteractiveObject label="Rate board" className="left-[8%] top-[34%] hidden lg:block" onActivate={() => setPrices(true)}><span className="font-mono text-[9px]">₹20</span></InteractiveObject><InteractiveObject label="Modem" className={`left-[59%] top-[55%] hidden sm:block ${routerBlink ? 'is-blinking' : ''}`} onActivate={router}><Router size={14}/></InteractiveObject><InteractiveObject label="Tube light" className="left-[72%] top-[8%] hidden lg:block" onActivate={light}><Lightbulb size={14}/></InteractiveObject>{toast && <div className="glass devanagari pointer-events-none absolute left-1/2 top-24 -translate-x-1/2 rounded-full px-4 py-2 text-[11px] text-[#fff4dc] shadow-xl">{toast}</div>}{prices && <div className="glass pointer-events-auto absolute left-1/2 top-1/2 w-[270px] -translate-x-1/2 -translate-y-1/2 rounded-2xl p-5"><button onClick={() => setPrices(false)} className="absolute right-4 top-4"><X size={14}/></button><p className="devanagari text-sm font-medium text-[#fff4dc]">सायबर कॅफे</p><div className="devanagari mt-4 grid grid-cols-[1fr_auto] gap-y-2 text-[11px] text-[#f5e8c8]/65"><span>इंटरनेट</span><b>₹20 / तास</b><span>प्रिंटआउट</span><b>₹5</b><span>स्कॅनिंग</span><b>₹10</b><span>सीडी राइटिंग</span><b>₹20</b></div><p className="mt-4 font-mono text-[7px] uppercase tracking-[.15em] text-[#f5e8c8]/25">Decorative price list • 2006</p></div>}</div>
}
