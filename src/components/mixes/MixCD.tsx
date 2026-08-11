import type { MixCD as MixCDType } from '../../types/mix'

export function MixCD({ mix }: { mix: MixCDType }) {
  const hue = [...mix.id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 45
  return <div className="mix-cd" style={{ '--mix-hue': `${hue}deg` } as React.CSSProperties}><div className="mix-cd-label"><strong>{mix.name}</strong><span>{new Date(mix.createdAt).getFullYear()} • {mix.tracks.length} tracks</span><small>Cybercafe.fm</small></div><i /></div>
}
