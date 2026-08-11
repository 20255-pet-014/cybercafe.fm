export type Station = '2000s बॉलीवुड' | 'कॉलेज LAN' | 'रात 2 बजे' | 'इंडी मिक्स' | 'पुराने नगमे'

export type TrackSource = { provider: 'youtube'; videoId: string }

export type Track = {
  id: string
  title: string
  artist: string
  station: Station
  duration: number
  accent: [string, string]
  artwork: string
  source: TrackSource
}

export const stations: Station[] = ['2000s बॉलीवुड', 'कॉलेज LAN', 'रात 2 बजे', 'इंडी मिक्स', 'पुराने नगमे']

export const tracks: Track[] = [
  { id: 'tum-se-hi', title: 'Tum Se Hi', artist: 'Mohit Chauhan', station: '2000s बॉलीवुड', duration: 321, accent: ['#d99b75', '#7b3547'], artwork: 'linear-gradient(145deg,#d99b75,#7b3547)', source: { provider: 'youtube', videoId: 'mt9xg0mmt28' } },
  { id: 'choo-lo', title: 'Choo Lo', artist: 'The Local Train', station: 'कॉलेज LAN', duration: 234, accent: ['#d5c6a5', '#446052'], artwork: 'linear-gradient(145deg,#d5c6a5,#446052)', source: { provider: 'youtube', videoId: 'sFMRqxCexDk' } },
  { id: 'aaoge-tum-kabhi', title: 'Aaoge Tum Kabhi', artist: 'The Local Train', station: 'रात 2 बजे', duration: 313, accent: ['#8197a7', '#182235'], artwork: 'linear-gradient(145deg,#8197a7,#182235)', source: { provider: 'youtube', videoId: 'i96UO8-GFvw' } },
  { id: 'kho-gaye', title: 'Kho Gaye Hum Kahan', artist: 'Jasleen Royal, Prateek Kuhad', station: 'इंडी मिक्स', duration: 213, accent: ['#e9a23b', '#b85c3b'], artwork: 'linear-gradient(145deg,#e9a23b,#b85c3b)', source: { provider: 'youtube', videoId: 'vt4jX0iRgCg' } },
  { id: 'tujh-mein-rab', title: 'Tujh Mein Rab Dikhta Hai', artist: 'Roop Kumar Rathod', station: 'पुराने नगमे', duration: 291, accent: ['#c99f78', '#58343c'], artwork: 'linear-gradient(145deg,#c99f78,#58343c)', source: { provider: 'youtube', videoId: 'qoq8B8ThgEM' } },
]
