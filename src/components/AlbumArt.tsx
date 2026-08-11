import { Disc3 } from 'lucide-react'
import type { Track } from '../data/tracks'

export function AlbumArt({ track, playing }: { track: Track; playing: boolean }) {
  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-white/15 shadow-[0_12px_30px_rgba(0,0,0,.3)]" style={{ background: `linear-gradient(145deg, ${track.accent[0]}, ${track.accent[1]})` }}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,.3),transparent_20%),repeating-radial-gradient(circle_at_75%_70%,transparent_0,transparent_10px,rgba(0,0,0,.08)_11px,transparent_12px)]" />
      <div className="absolute -bottom-[24%] -right-[22%] h-[78%] w-[78%] rounded-full border-[18px] border-black/50 bg-[#111]/70 shadow-2xl">
        <div className={`absolute inset-3 grid place-items-center rounded-full border border-white/10 ${playing ? 'opacity-100' : 'opacity-60'}`}><Disc3 className="h-1/2 w-1/2 text-white/25" /></div>
      </div>
      <div className="absolute left-5 top-5 font-mono text-[9px] uppercase leading-relaxed tracking-[.2em] text-white/65">CCF<br/>Stereo</div>
      <div className="absolute bottom-5 left-5 max-w-[55%] text-sm font-semibold leading-tight text-white/90">{track.title}</div>
    </div>
  )
}
