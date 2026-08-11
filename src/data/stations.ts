import { curatedTracks } from './curatedTracks'
import { fallbackTracks } from './fallbackTracks'

const youtubePlaylistId = import.meta.env.VITE_YT_PLAYLIST_ID || 'PLT6rCVofbxZM'

export type StationSource = { provider: 'youtube'; type: 'playlist'; playlistId: string }

export type Station = {
  id: string
  name: string
  devanagariName?: string
  description?: string
  mood?: string
  source: StationSource
  videoIds?: string[]
  isFavorites?: boolean
}

export const stations: Station[] = [
  {
    id: 'saloon-reference',
    name: 'Purani Yaadein',
    devanagariName: 'पुरानी यादें',
    mood: 'nostalgic',
    source: { provider: 'youtube', type: 'playlist', playlistId: youtubePlaylistId },
    videoIds: curatedTracks.map(track => track.videoId),
  },
  {
    id: 'cyber-classics',
    name: 'Cyber Classics',
    devanagariName: 'सायबर क्लासिक्स',
    mood: '2000s',
    source: { provider: 'youtube', type: 'playlist', playlistId: 'local-cyber-classics' },
    videoIds: [fallbackTracks[1].videoId, fallbackTracks[2].videoId, fallbackTracks[0].videoId],
  },
]

export default stations
