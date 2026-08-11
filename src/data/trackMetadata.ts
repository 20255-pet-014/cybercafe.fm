export type TrackMetadata = { title: string; artist: string; artwork: string }

export const trackMetadata: Record<string, TrackMetadata> = {
  '7KKVb0_IdD4': {
    title: 'Cyber Classics • Track 01',
    artist: 'Cybercafe.fm',
    artwork: '/covers/cybercafe-default.webp',
  },
  mLbF9abkNjg: {
    title: 'Cyber Classics • Track 02',
    artist: 'Cybercafe.fm',
    artwork: '/covers/cybercafe-default.webp',
  },
  '6IZTssBAXjo': {
    title: 'Cyber Classics • Track 03',
    artist: 'Cybercafe.fm',
    artwork: '/covers/cybercafe-default.webp',
  },
}

export const defaultMetadata = {
  title: 'Now Playing',
  artist: 'Cybercafe.fm',
  artwork: '/covers/cybercafe-default.webp',
} satisfies TrackMetadata

export function getTrackMetadata(videoId?: string): TrackMetadata { return videoId ? trackMetadata[videoId] ?? defaultMetadata : defaultMetadata }

export default trackMetadata
