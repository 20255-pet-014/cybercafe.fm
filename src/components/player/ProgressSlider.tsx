import { Slider } from '../ui/slider'
import { useState } from 'react'

const stamp = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

export function ProgressSlider({ currentTime, duration, disabled, onSeek }: { currentTime: number; duration: number; disabled?: boolean; onSeek: (time: number) => void }) {
  const [preview, setPreview] = useState<number | null>(null)
  const shown = preview ?? currentTime
  return <div className="grid grid-cols-[34px_1fr_34px] items-center gap-2 font-mono text-[8px] text-[#f5e8c8]/45 sm:text-[9px]"><span>{stamp(shown)}</span><Slider disabled={disabled} aria-label="Track progress" value={[shown]} max={duration || 1} step={1} onValueChange={value => setPreview(value[0])} onValueCommit={value => { onSeek(value[0]); setPreview(null) }}/><span className="text-right">{stamp(duration)}</span></div>
}
