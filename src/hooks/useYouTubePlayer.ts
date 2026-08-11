import { useCallback, useEffect, useRef, useState } from 'react'
import { logPlayerDiagnostic } from '../lib/playerDiagnostics'
import type { PlaybackError, PlaybackState, RepeatMode } from '../types/player'

let apiPromise: Promise<typeof YT> | null = null

function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (apiPromise) return apiPromise
  apiPromise = new Promise(resolve => {
    const previous = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => { previous?.(); resolve(window.YT) }
    if (!document.getElementById('youtube-iframe-api')) {
      const script = document.createElement('script')
      script.id = 'youtube-iframe-api'
      script.src = 'https://www.youtube.com/iframe_api'
      document.head.appendChild(script)
    }
  })
  return apiPromise
}

const errorMessage = (code: number) => code === 100 || code === 101 || code === 150
  ? 'हे गाणं सध्या उपलब्ध नाही.'
  : code === 5
    ? /Electron|Code\//i.test(navigator.userAgent)
      ? 'YouTube या app preview मध्ये चालत नाही. Chrome किंवा Firefox मध्ये साइट उघडा.'
      : 'हा ट्रॅक HTML5 player मध्ये चालू शकला नाही.'
    : code === 153 ? 'YouTube referrer तपासता आला नाही.' : 'कनेक्शनमध्ये काहीतरी गडबड झाली.'

export function useYouTubePlayer(initialVideoId: string, _fallbackVideoIds: readonly string[] = [initialVideoId], onEnded?: () => void, initialVolume = 70, initialPlaylistId?: string) {
  void _fallbackVideoIds
  const containerRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YT.Player | null>(null)
  const initialVideoRef = useRef(initialVideoId)
  const initialPlaylistRef = useRef(initialPlaylistId)
  const initialVolumeRef = useRef(initialVolume)
  const endedRef = useRef(onEnded)
  const pendingPlayRef = useRef(false)
  const bufferingTimerRef = useRef<number | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [playbackState, setPlaybackState] = useState<PlaybackState>('idle')
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(initialVolume)
  const [error, setError] = useState<PlaybackError | null>(null)
  const [currentVideoId, setCurrentVideoId] = useState<string | undefined>(initialVideoId)
  const [currentVideoData, setCurrentVideoData] = useState({ videoId: initialVideoId, title: '', author: '' })
  const [currentPlaylistIndex, setCurrentPlaylistIndex] = useState<number | undefined>()
  const [playlistVideoIds, setPlaylistVideoIds] = useState<string[]>([])
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState<RepeatMode>('all')
  useEffect(() => { endedRef.current = onEnded }, [onEnded])

  const sync = useCallback((player: YT.Player) => {
    const data = player.getVideoData?.()
    if (data?.video_id) {
      setCurrentVideoId(data.video_id)
      setCurrentVideoData({ videoId: data.video_id, title: data.title ?? '', author: data.author ?? '' })
    }
    const nextDuration = player.getDuration?.() || 0
    setDuration(nextDuration)
    const index = player.getPlaylistIndex?.()
    if (index >= 0) setCurrentPlaylistIndex(index)
    const ids = player.getPlaylist?.()
    if (ids?.length) setPlaylistVideoIds(ids)
  }, [])

  useEffect(() => {
    let cancelled = false
    let player: YT.Player | null = null
    let frame = 0
    const container = containerRef.current
    if (!container) return

    const paint = () => {
      const active = playerRef.current
      if (active) {
        setCurrentTime(active.getCurrentTime?.() || 0)
        setDuration(active.getDuration?.() || 0)
      }
      frame = requestAnimationFrame(paint)
    }

    void loadYouTubeApi().then(api => {
      if (cancelled) return
      const mount = document.createElement('div')
      container.replaceChildren(mount)
      const playlistVars = initialPlaylistRef.current ? { listType: 'playlist' as const, list: initialPlaylistRef.current } : {}
      player = new api.Player(mount, {
        // YouTube requires an embedded player viewport of at least 200×200.
        // Its parent clips this iframe, so the site still exposes only our UI.
        width: 480,
        height: 270,
        ...(initialPlaylistRef.current ? {} : { videoId: initialVideoRef.current }),
        playerVars: {
          ...playlistVars,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          origin: window.location.origin,
        },
        events: {
          onReady: event => {
            if (cancelled) return
            playerRef.current = event.target
            event.target.setLoop(true)
            event.target.setShuffle(false)
            event.target.setVolume(initialVolumeRef.current)
            sync(event.target)
            setIsReady(true)
            setPlaybackState('ready')
            logPlayerDiagnostic('youtube', 'player-ready', { playlistId: initialPlaylistRef.current, origin: window.location.origin })
            if (pendingPlayRef.current) { pendingPlayRef.current = false; event.target.playVideo() }
          },
          onStateChange: event => {
            if (cancelled) return
            if (bufferingTimerRef.current) {
              window.clearTimeout(bufferingTimerRef.current)
              bufferingTimerRef.current = null
            }
            const states: Partial<Record<YT.PlayerState, PlaybackState>> = { [YT.PlayerState.PLAYING]: 'playing', [YT.PlayerState.PAUSED]: 'paused', [YT.PlayerState.BUFFERING]: 'buffering', [YT.PlayerState.CUED]: 'ready', [YT.PlayerState.ENDED]: 'ended' }
            const state = states[event.data] ?? 'idle'
            setPlaybackState(state)
            sync(event.target)
            logPlayerDiagnostic('youtube', 'state-change', { code: event.data, state })
            if (event.data === YT.PlayerState.PLAYING) setError(null)
            if (event.data === YT.PlayerState.BUFFERING && /Electron|Code\//i.test(navigator.userAgent)) {
              bufferingTimerRef.current = window.setTimeout(() => {
                const message = 'Editor preview मध्ये media अडकलं आहे. http://localhost:5173 Chrome किंवा Firefox मध्ये उघडा.'
                setError({ code: 5, message })
                setPlaybackState('error')
                logPlayerDiagnostic('youtube', 'embedded-browser-timeout', { userAgent: navigator.userAgent })
              }, 10000)
            }
            if (event.data === YT.PlayerState.ENDED) endedRef.current?.()
          },
          onError: event => {
            const message = errorMessage(event.data)
            setError({ code: event.data, message })
            setPlaybackState('error')
            logPlayerDiagnostic('youtube', 'player-error', { code: event.data, message })
            try { event.target.nextVideo() } catch { /* no next track */ }
          },
        },
      })
      frame = requestAnimationFrame(paint)
    })

    return () => {
      cancelled = true
      if (bufferingTimerRef.current) window.clearTimeout(bufferingTimerRef.current)
      cancelAnimationFrame(frame)
      playerRef.current = null
      player?.destroy()
      container.replaceChildren()
    }
  }, [sync])

  const play = useCallback(() => { const player = playerRef.current; if (player) player.playVideo(); else pendingPlayRef.current = true }, [])
  const pause = useCallback(() => { pendingPlayRef.current = false; playerRef.current?.pauseVideo() }, [])
  const togglePlay = useCallback(() => playbackState === 'playing' ? pause() : play(), [pause, play, playbackState])
  const seekTo = useCallback((seconds: number) => playerRef.current?.seekTo(seconds, true), [])
  const setVolume = useCallback((value: number) => { const safe = Math.max(0, Math.min(100, value)); playerRef.current?.setVolume(safe); setVolumeState(safe) }, [])
  const loadVideo = useCallback((videoId: string, autoplay = false) => { setError(null); if (autoplay) playerRef.current?.loadVideoById(videoId); else playerRef.current?.cueVideoById(videoId) }, [])
  const loadStation = useCallback((_stationId: string, playlistId: string, autoplay = false) => {
    setError(null)
    const settings: YT.IPlaylistSettings = { listType: 'playlist', list: playlistId, index: 0 }
    if (autoplay) playerRef.current?.loadPlaylist(settings); else playerRef.current?.cuePlaylist(settings)
  }, [])
  const next = useCallback(() => playerRef.current?.nextVideo(), [])
  const previous = useCallback(() => playerRef.current?.previousVideo(), [])
  const toggleShuffle = useCallback(() => setShuffle(value => { playerRef.current?.setShuffle(!value); return !value }), [])
  const toggleRepeat = useCallback(() => setRepeat(value => { const nextValue = value === 'all' ? 'off' : 'all'; playerRef.current?.setLoop(nextValue === 'all'); return nextValue }), [])

  return { containerRef, isReady, isPlaying: playbackState === 'playing', isBuffering: playbackState === 'buffering', playbackState, currentTime, duration, volume, error, activeStationId: null, currentVideoId, currentVideoData, currentPlaylistIndex, playlistVideoIds, shuffle, repeat, play, pause, togglePlay, seekTo, setVolume, loadVideo, loadStation, next, previous, toggleShuffle, toggleRepeat }
}
