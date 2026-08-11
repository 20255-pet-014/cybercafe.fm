export type PlaybackState = 'idle' | 'ready' | 'playing' | 'paused' | 'buffering' | 'ended' | 'error'

export type PlaybackError = { code: number; message: string }
export type RepeatMode = 'off' | 'all'

export type ProviderName = 'youtube'

export type ProviderCapabilities = {
  canSeek: boolean
  canSetVolume: boolean
  canNext: boolean
  canPrevious: boolean
}

export interface PlaybackProvider {
  provider: ProviderName
  isReady: boolean
  isPlaying: boolean
  isBuffering: boolean
  playbackState: PlaybackState
  currentTime: number
  duration: number
  volume: number
  error: PlaybackError | null
  capabilities: ProviderCapabilities
  play(): void
  pause(): void
  togglePlay(): void
  next?(): void
  previous?(): void
  seek?(seconds: number): void
  setVolume?(volume: number): void
  destroy?(): void
}
