import type { Station } from '../data/stations'

export function StationSelector({ stations, active, onSelect }: { stations: Station[]; active: Station | null; onSelect: (station: Station) => void }) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto">
      {stations.map(station => (
        <button key={station.id} onClick={() => onSelect(station)} className={`devanagari whitespace-nowrap rounded-full border px-3.5 py-2 text-[11px] font-medium transition ${active?.id === station.id ? 'border-[#f5e8c8]/25 bg-[#f5e8c8]/15 text-[#fff4de]' : 'border-white/10 bg-black/10 text-white/55 hover:bg-white/10 hover:text-white/80'}`}>
          {station.devanagariName ?? station.name}
        </button>
      ))}
    </div>
  )
}
