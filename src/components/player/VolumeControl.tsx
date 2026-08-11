import { Volume2 } from 'lucide-react'
import { Slider } from '../ui/slider'

export function VolumeControl({ volume, disabled, onVolume }: { volume: number; disabled?: boolean; onVolume: (volume: number) => void }) {
  return <div className={`flex items-center justify-center gap-2 text-[#f5e8c8]/55 ${disabled ? 'opacity-30' : ''}`}><Volume2 size={14}/><Slider disabled={disabled} className="w-20 sm:w-24" aria-label="Volume" value={[volume]} max={100} step={1} onValueChange={value => onVolume(value[0])}/></div>
}
