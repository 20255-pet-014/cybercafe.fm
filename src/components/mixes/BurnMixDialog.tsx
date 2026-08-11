import { useEffect, useMemo, useRef, useState } from 'react'
import { Disc3, X } from 'lucide-react'
import { curatedTracks } from '../../data/curatedTracks'
import { readStorage, STORAGE_KEYS } from '../../lib/storage'
import type { SavedTrack } from '../../types/mix'

export function BurnMixDialog({ onClose, onBurn }: { onClose: () => void; onBurn: (name: string, tracks: SavedTrack[]) => void }) {
  const [favoriteIds] = useState<string[]>(() => readStorage(STORAGE_KEYS.favorites, []))
  const [selected, setSelected] = useState<string[]>(() => readStorage(STORAGE_KEYS.favorites, []))
  const [name, setName] = useState('Monsoon 2006')
  const [progress, setProgress] = useState(0)
  const timerRef = useRef<number | null>(null)
  useEffect(() => () => { if (timerRef.current) window.clearInterval(timerRef.current) }, [])
  const tracks = useMemo(() => favoriteIds.map(id => { const known = curatedTracks.find(track => track.videoId === id); return { id, sourceId: id, provider: 'youtube' as const, title: known?.title ?? 'Saved song', artist: known?.artist, artwork: known?.artwork } }), [favoriteIds])
  const burn = () => {
    if (!selected.length || progress) return
    timerRef.current = window.setInterval(() => setProgress(value => {
      const next = Math.min(100, value + 8)
      if (next === 100 && timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null; window.setTimeout(() => { onBurn(name, tracks.filter(track => selected.includes(track.id))); onClose() }, 450) }
      return next
    }), 120)
  }
  const stage = progress < 20 ? 'Preparing disc...' : progress < 80 ? `Writing track ${String(Math.max(1, Math.ceil((progress / 100) * selected.length))).padStart(2, '0')}...` : progress < 100 ? 'Finalizing disc...' : 'सीडी तयार आहे.'
  return <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Burn a Mix CD"><div className="glass burn-dialog"><button className="absolute right-4 top-4 text-[#f5e8c8]/55" onClick={onClose} aria-label="Close"><X size={17}/></button><div className="flex items-center gap-2 text-[#e9a23b]"><Disc3 size={18}/><h2 className="font-mono text-xs font-medium uppercase tracking-[.16em]">Burn a Mix CD</h2></div>{!tracks.length ? <div className="py-12 text-center"><p className="devanagari text-lg text-[#fff4dc]">पहिले काही गाणी सेव्ह करा.</p><p className="devanagari mt-2 text-xs text-[#f5e8c8]/45">गाणं आवडलं की ♥ दाबा.</p></div> : <><label className="mt-6 block font-mono text-[8px] uppercase tracking-[.18em] text-[#f5e8c8]/45">CD name<input value={name} maxLength={32} disabled={progress > 0} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-lg border border-white/12 bg-black/20 px-3 py-2.5 text-sm text-[#fff4dc] outline-none focus:border-[#e9a23b]/50"/></label><div className="mt-4 max-h-48 space-y-1 overflow-auto pr-1">{tracks.map(track => <label key={track.id} className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 hover:bg-white/5"><input type="checkbox" checked={selected.includes(track.id)} disabled={progress > 0} onChange={() => setSelected(ids => ids.includes(track.id) ? ids.filter(id => id !== track.id) : [...ids, track.id])} className="accent-[#e9a23b]"/><span className="min-w-0"><strong className="block truncate text-xs font-medium text-[#fff4dc]">{track.title}</strong><small className="block truncate text-[9px] text-[#f5e8c8]/40">{track.artist}</small></span></label>)}</div>{progress > 0 && <div className="mt-4"><div className="mb-1 flex justify-between font-mono text-[8px] text-[#f5e8c8]/55"><span>{stage}</span><span>{progress}%</span></div><div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-[#e9a23b] transition-all" style={{ width: `${progress}%` }}/></div></div>}<button disabled={!selected.length || progress > 0} onClick={burn} className="mt-5 w-full rounded-lg border border-[#e9a23b]/30 bg-[#e9a23b]/15 py-3 font-mono text-[10px] uppercase tracking-[.16em] text-[#fff1d3] disabled:opacity-30">Burn CD</button></>}</div></div>
}
