import { useState } from 'react'
import { Disc3, Pencil, Play, Trash2, X } from 'lucide-react'
import type { MixCD as MixCDType, SavedTrack } from '../../types/mix'
import { useMixCDs } from '../../hooks/useMixCDs'
import { BurnMixDialog } from './BurnMixDialog'
import { MixCD } from './MixCD'

export function MixLibrary() {
  const [open, setOpen] = useState(false)
  const [burnOpen, setBurnOpen] = useState(false)
  const { mixes, createMix, renameMix, deleteMix } = useMixCDs()
  const play = (mix: MixCDType) => { window.dispatchEvent(new CustomEvent('cybercafe:play-mix', { detail: mix })); setOpen(false) }
  const rename = (mix: MixCDType) => { const name = window.prompt('Name this CD', mix.name); if (name) renameMix(mix.id, name) }
  const remove = (mix: MixCDType) => { if (window.confirm(`Delete “${mix.name}”?`)) deleteMix(mix.id) }
  const burn = (name: string, tracks: SavedTrack[]) => createMix(name, tracks)
  return <><div className="relative"><button onClick={() => setOpen(value => !value)} className="glass utility-button"><Disc3 size={14}/><span>माझ्या सीडी</span>{mixes.length > 0 && <b>{mixes.length}</b>}</button>{open && <div className="glass utility-panel absolute bottom-12 right-0 w-[min(390px,calc(100vw-2rem))] rounded-2xl p-4"><div className="flex items-center justify-between"><div><p className="font-mono text-[9px] uppercase tracking-[.2em] text-[#e9a23b]">My CDs</p><p className="devanagari mt-1 text-[10px] text-[#f5e8c8]/45">माझ्या सीडी</p></div><button onClick={() => setOpen(false)}><X size={15}/></button></div><button onClick={() => setBurnOpen(true)} className="mt-4 w-full rounded-xl border border-dashed border-[#e9a23b]/30 py-2.5 font-mono text-[9px] uppercase tracking-[.15em] text-[#e9a23b]">+ Burn a Mix CD</button><div className="no-scrollbar mt-4 max-h-[55vh] space-y-3 overflow-auto">{mixes.length === 0 ? <p className="devanagari py-8 text-center text-xs text-[#f5e8c8]/40">अजून कोणतीही सीडी नाही.</p> : mixes.map(mix => <div key={mix.id} className="flex items-center gap-3 rounded-xl bg-black/10 p-2"><MixCD mix={mix}/><div className="min-w-0 flex-1"><strong className="block truncate text-xs text-[#fff4dc]">{mix.name}</strong><small className="font-mono text-[8px] text-[#f5e8c8]/35">{mix.tracks.length} TRACKS</small><div className="mt-2 flex gap-3 text-[#f5e8c8]/55"><button onClick={() => play(mix)} aria-label={`Play ${mix.name}`}><Play size={13}/></button><button onClick={() => rename(mix)} aria-label={`Rename ${mix.name}`}><Pencil size={12}/></button><button onClick={() => remove(mix)} aria-label={`Delete ${mix.name}`}><Trash2 size={12}/></button></div></div></div>)}</div></div>}</div>{burnOpen && <BurnMixDialog onClose={() => setBurnOpen(false)} onBurn={burn}/>}</>
}
