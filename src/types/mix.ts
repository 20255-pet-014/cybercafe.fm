export type SavedTrack = {
  id: string
  title: string
  artist?: string
  artwork?: string
  provider: 'youtube'
  sourceId: string
  stationId?: string
}

export type MixCD = {
  id: string
  name: string
  createdAt: number
  tracks: SavedTrack[]
}
