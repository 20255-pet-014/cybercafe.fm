import { useState } from 'react'
import { Volume2, X } from 'lucide-react'
import { Slider } from '../ui/slider'
import { useAmbience, type AmbienceLayerId } from '../../hooks/useAmbience'

const labels: Record<AmbienceLayerId, string> = { rain: 'Rain', fan: 'Fan', keyboard: 'Keyboard', room: 'Café room' }

export function AmbienceMixer() {
  const [open, setOpen] = useState(false)
  const { settings, toggleMaster, setMasterVolume, toggleLayer, setLayerVolume } = useAmbience()
  return <div className="relative"><button onClick={() => setOpen(value => !value)} className="glass utility-button" aria-expanded={open}><Volume2 size={14}/><span>कॅफेचा आवाज</span></button>{open && <div className="glass utility-panel absolute bottom-12 right-0 w-[min(310px,calc(100vw-2rem))] rounded-2xl p-4"><div className="mb-4 flex items-center justify-between"><div><p className="font-mono text-[9px] uppercase tracking-[.2em] text-[#e9a23b]">Room sound</p><p className="devanagari mt-1 text-[10px] text-[#f5e8c8]/45">हलका आवाज, जुन्या आठवणी</p></div><button onClick={() => setOpen(false)} aria-label="Close ambience"><X size={15}/></button></div><div className="mb-3 flex items-center gap-3"><button onClick={toggleMaster} className={`h-5 w-9 rounded-full p-0.5 transition ${settings.enabled ? 'bg-[#e9a23b]/70' : 'bg-white/15'}`}><span className={`block h-4 w-4 rounded-full bg-[#fff4dc] transition ${settings.enabled ? 'translate-x-4' : ''}`}/></button><span className="text-xs text-[#f5e8c8]/75">Master</span><Slider className="ml-auto w-24" value={[settings.masterVolume]} max={1} step={.05} onValueChange={v => setMasterVolume(v[0])}/></div><div className="space-y-1.5">{(Object.keys(labels) as AmbienceLayerId[]).map(id => <div key={id} className="grid grid-cols-[68px_34px_1fr] items-center gap-2 rounded-xl bg-black/10 px-2.5 py-1.5"><span className="text-[11px] text-[#f5e8c8]/65">{labels[id]}</span><button onClick={() => toggleLayer(id)} aria-label={`Toggle ${labels[id]}`} className={`h-4 w-7 rounded-full p-0.5 ${settings.layers[id].enabled ? 'bg-[#e9a23b]/65' : 'bg-white/10'}`}><span className={`block h-3 w-3 rounded-full bg-[#fff4dc] transition ${settings.layers[id].enabled ? 'translate-x-3' : ''}`}/></button><Slider value={[settings.layers[id].volume]} max={1} step={.05} onValueChange={v => setLayerVolume(id, v[0])}/></div>)}</div></div>}</div>
}
