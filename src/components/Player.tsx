import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, Link, Repeat2, Shuffle, Terminal, Wifi, X } from 'lucide-react'
import stationsData, { type Station } from '../data/stations'
import { curatedTracks } from '../data/curatedTracks'
import { useYouTubePlayer } from '../hooks/useYouTubePlayer'
import type { PlaybackProvider } from '../types/player'
import { StationSelector } from './StationSelector'
import { CdDisc } from './player/CdDisc'
import { PlaybackControls } from './player/PlaybackControls'
import { ProgressSlider } from './player/ProgressSlider'
import { TrackInfo } from './player/TrackInfo'
import { VolumeControl } from './player/VolumeControl'
import { YouTubePlayer } from './player/YouTubePlayer'
import { readStorage, readStorageString, STORAGE_KEYS, writeStorage } from '../lib/storage'
import type { MixCD } from '../types/mix'
import { getPlayerDiagnostics, logPlayerDiagnostic, subscribePlayerDiagnostics, type PlayerDiagnostic } from '../lib/playerDiagnostics'

const findStation = (id: string | null) => stationsData.find(station => station.id === id) ?? stationsData[0]
const defaultYouTubeStation = stationsData[0]
const canEmbedPlaylist = (playlistId: string) => playlistId.startsWith('PL') && !playlistId.startsWith('local-')

export function Player() {
  const [favorites, setFavorites] = useState<string[]>(() => readStorage(STORAGE_KEYS.favorites, []))
  const favoriteStation = useMemo<Station | null>(() => favorites.length ? { id: 'my-mix', name: 'My Mix', devanagariName: 'माझी गाणी', mood: 'personal', source: { provider: 'youtube', type: 'playlist', playlistId: 'favorites' }, videoIds: favorites, isFavorites: true } : null, [favorites])
  const availableStations = useMemo(() => favoriteStation ? [...stationsData, favoriteStation] : stationsData, [favoriteStation])
  const [activeStation, setActiveStation] = useState<Station>(() => findStation(readStorageString(STORAGE_KEYS.lastStation)))
  const [positions, setPositions] = useState<Record<string, number>>(() => readStorage(STORAGE_KEYS.stationPosition, {}))
  const initialQueue = findStation(readStorageString(STORAGE_KEYS.lastStation)).videoIds ?? defaultYouTubeStation.videoIds ?? []
  const [trackIndex, setTrackIndex] = useState(() => Math.max(0, Math.min(readStorage<Record<string, number>>(STORAGE_KEYS.stationPosition, {})[findStation(readStorageString(STORAGE_KEYS.lastStation)).id] ?? 0, initialQueue.length - 1)))
  const [shuffle, setShuffle] = useState(() => readStorageString(STORAGE_KEYS.shuffle) === 'true')
  const [initialVolume] = useState(() => { const stored = Number(readStorageString(STORAGE_KEYS.volume, '70')); return Number.isFinite(stored) ? Math.max(0, Math.min(100, stored)) : 70 })
  const [toast, setToast] = useState('')
  const [isTuning, setIsTuning] = useState(false)
  const [debugOpen, setDebugOpen] = useState(() => new URLSearchParams(window.location.search).has('debug'))
  const [diagnostics, setDiagnostics] = useState<PlayerDiagnostic[]>(getPlayerDiagnostics)
  const advanceRef = useRef<() => void>(() => undefined)
  const interactedRef = useRef(false)
  const tuningTimerRef = useRef<number | null>(null)
  const queue = useMemo(() => activeStation.videoIds?.length ? activeStation.videoIds : defaultYouTubeStation.videoIds ?? [], [activeStation.videoIds])
  const videoId = queue[Math.min(trackIndex, Math.max(0, queue.length - 1))] ?? defaultYouTubeStation.videoIds?.[0] ?? ''
  const candidatePlaylistId = !activeStation.isFavorites ? activeStation.source.playlistId : undefined
  const initialYouTubePlaylistId = candidatePlaylistId && canEmbedPlaylist(candidatePlaylistId) ? candidatePlaylistId : undefined
  const youtube = useYouTubePlayer(videoId, queue, () => advanceRef.current(), initialVolume, initialYouTubePlaylistId)
  const { loadStation: loadYouTubeStation, loadVideo: loadYouTubeVideo, next: nextYouTube, previous: previousYouTube } = youtube
  const loadYouTubeSource = useCallback((source: string, autoplay = false) => source.startsWith('playlist:') ? loadYouTubeStation('station', source.slice(9), autoplay) : loadYouTubeVideo(source, autoplay), [loadYouTubeStation, loadYouTubeVideo])
  const youtubeAdapter = useMemo<PlaybackProvider & { load(source: string, autoplay?: boolean): void }>(() => ({
    provider: 'youtube', isReady: youtube.isReady, isPlaying: youtube.isPlaying, isBuffering: youtube.isBuffering,
    playbackState: youtube.playbackState, currentTime: youtube.currentTime, duration: youtube.duration,
    volume: youtube.volume, error: youtube.error,
    capabilities: { canSeek: true, canSetVolume: true, canNext: true, canPrevious: true },
    play: youtube.play, pause: youtube.pause, togglePlay: youtube.togglePlay, seek: youtube.seekTo,
    setVolume: youtube.setVolume, load: loadYouTubeSource,
  }), [loadYouTubeSource, youtube.currentTime, youtube.duration, youtube.error, youtube.isBuffering, youtube.isPlaying, youtube.isReady, youtube.pause, youtube.play, youtube.playbackState, youtube.seekTo, youtube.setVolume, youtube.togglePlay, youtube.volume])
  const player = youtubeAdapter
  useEffect(() => subscribePlayerDiagnostics(setDiagnostics), [])
  useEffect(() => { logPlayerDiagnostic('system', 'active-provider', { provider: activeStation.source.provider, station: activeStation.id }) }, [activeStation.id, activeStation.source.provider])

  const knownTrack = curatedTracks.find(track => track.videoId === youtube.currentVideoId)
  const title = youtube.currentVideoData.title || knownTrack?.title || 'Cybercafe.fm'
  const artist = youtube.currentVideoData.author || knownTrack?.artist || 'Unknown Artist'
  const currentId = youtube.currentVideoId || videoId
  const thumbnail = `https://i.ytimg.com/vi/${currentId}/hqdefault.jpg`
  const isFavorite = favorites.includes(currentId)
  const usesYouTubePlaylist = !activeStation.isFavorites && canEmbedPlaylist(activeStation.source.playlistId)

  const chooseIndex = useCallback((direction: 1 | -1) => {
    if (!queue.length) return 0
    if (shuffle && queue.length > 1) { let choice = trackIndex; while (choice === trackIndex) choice = Math.floor(Math.random() * queue.length); return choice }
    return (trackIndex + direction + queue.length) % queue.length
  }, [queue.length, shuffle, trackIndex])
  const goToIndex = useCallback((index: number, autoplay = true) => {
    if (!queue[index]) return
    setTrackIndex(index)
    setPositions(current => { const next = { ...current, [activeStation.id]: index }; writeStorage(STORAGE_KEYS.stationPosition, next); return next })
    player.load(queue[index], autoplay)
  }, [activeStation.id, player, queue])
  const nextTrack = useCallback(() => { if (!player.capabilities.canNext) return; if (usesYouTubePlaylist) nextYouTube(); else goToIndex(chooseIndex(1)) }, [chooseIndex, goToIndex, nextYouTube, player.capabilities.canNext, usesYouTubePlaylist])
  const previousTrack = useCallback(() => { if (!player.capabilities.canPrevious) return; if (player.currentTime > 5) { player.seek?.(0); return } if (usesYouTubePlaylist) previousYouTube(); else goToIndex(chooseIndex(-1)) }, [chooseIndex, goToIndex, player, previousYouTube, usesYouTubePlaylist])
  useEffect(() => { advanceRef.current = nextTrack }, [nextTrack])
  useEffect(() => { writeStorage(STORAGE_KEYS.volume, String(youtube.volume)) }, [youtube.volume])
  useEffect(() => { writeStorage(STORAGE_KEYS.shuffle, String(shuffle)) }, [shuffle])

  const togglePlay = useCallback(() => {
    interactedRef.current = true
    player.togglePlay()
  }, [player])
  const selectStation = useCallback((station: Station) => {
    const shouldResume = interactedRef.current && player.isPlaying
    player.pause()
    setIsTuning(true)
    if (tuningTimerRef.current) window.clearTimeout(tuningTimerRef.current)
    tuningTimerRef.current = window.setTimeout(() => {
      setActiveStation(station)
      writeStorage(STORAGE_KEYS.lastStation, station.id)
      const stationQueue = station.videoIds?.length ? station.videoIds : defaultYouTubeStation.videoIds ?? []
      const nextIndex = Math.max(0, Math.min(positions[station.id] ?? 0, stationQueue.length - 1))
      setTrackIndex(nextIndex)
      if (!station.isFavorites && canEmbedPlaylist(station.source.playlistId)) player.load(`playlist:${station.source.playlistId}`, shouldResume)
      else player.load(stationQueue[nextIndex], shouldResume)
      window.setTimeout(() => setIsTuning(false), 260)
    }, 260)
  }, [player, positions])
  const toggleFavorite = useCallback(() => {
    const next = isFavorite ? favorites.filter(id => id !== currentId) : [...favorites, currentId]
    setFavorites(next); writeStorage(STORAGE_KEYS.favorites, next)
    setToast(isFavorite ? 'मिक्समधून काढलं.' : 'मिक्स सीडीसाठी सेव्ह केलं.')
    window.setTimeout(() => setToast(''), 1800)
  }, [currentId, favorites, isFavorite])
  useEffect(() => {
    const playMix = (event: Event) => {
      const mix = (event as CustomEvent<MixCD>).detail
      if (!mix?.tracks.length) return
      const youtubeTracks = mix.tracks.filter(track => track.provider === 'youtube')
      if (youtubeTracks.length === mix.tracks.length) {
        const station: Station = { id: `mix-${mix.id}`, name: mix.name, devanagariName: mix.name, mood: 'personal', source: { provider: 'youtube', type: 'playlist', playlistId: `local-${mix.id}` }, videoIds: youtubeTracks.map(track => track.sourceId), isFavorites: true }
        selectStation(station)
      } else setToast('या सीडीमध्ये YouTube tracks उपलब्ध नाहीत.')
      window.setTimeout(() => setToast(''), 2400)
    }
    window.addEventListener('cybercafe:play-mix', playMix)
    return () => window.removeEventListener('cybercafe:play-mix', playMix)
  }, [player, selectStation])
  useEffect(() => () => { if (tuningTimerRef.current) window.clearTimeout(tuningTimerRef.current) }, [])
  const copyLink = async () => {
    const link = `https://youtube.com/watch?v=${currentId}`
    try { await navigator.clipboard.writeText(link); setToast('लिंक कॉपी झाली'); window.setTimeout(() => setToast(''), 1800) } catch { setToast('लिंक कॉपी झाली नाही') }
  }
  const copyDiagnostics = async () => {
    const report = [
      `Cybercafe.fm player report`,
      `origin=${window.location.origin}`,
      `online=${navigator.onLine}`,
      `station=${activeStation.id}`,
      `provider=${activeStation.source.provider}`,
      `ready=${player.isReady}`,
      `state=${player.playbackState}`,
      `error=${player.error?.code ?? 'none'} ${player.error?.message ?? ''}`,
      `userAgent=${navigator.userAgent}`,
      '',
      ...diagnostics.map(item => `${item.at} [${item.provider}] ${item.event}${item.detail ? ` ${item.detail}` : ''}`),
    ].join('\n')
    try { await navigator.clipboard.writeText(report); setToast('Player log copied.') } catch { setToast('Could not copy player log.') }
    window.setTimeout(() => setToast(''), 1800)
  }

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable || !player.isReady) return
      if (event.code === 'Space') { event.preventDefault(); togglePlay() }
      else if (event.key === 'ArrowRight' && player.capabilities.canSeek) player.seek?.(Math.min(player.currentTime + 5, player.duration))
      else if (event.key === 'ArrowLeft' && player.capabilities.canSeek) player.seek?.(Math.max(player.currentTime - 5, 0))
      else if (event.key === 'ArrowUp' && player.capabilities.canSetVolume) { event.preventDefault(); player.setVolume?.(Math.min(player.volume + 5, 100)) }
      else if (event.key === 'ArrowDown' && player.capabilities.canSetVolume) { event.preventDefault(); player.setVolume?.(Math.max(player.volume - 5, 0)) }
      else if (event.key.toLowerCase() === 'n') nextTrack()
      else if (event.key.toLowerCase() === 's') setShuffle(value => !value)
      else if (event.key.toLowerCase() === 'f') toggleFavorite()
    }
    window.addEventListener('keydown', keydown); return () => window.removeEventListener('keydown', keydown)
  }, [nextTrack, player, toggleFavorite, togglePlay])

  useEffect(() => {
    if (!('mediaSession' in navigator) || !('MediaMetadata' in window)) return
    navigator.mediaSession.metadata = new MediaMetadata({ title, artist, album: `${activeStation.name} — Cybercafe.fm`, artwork: thumbnail ? [{ src: thumbnail }] : [] })
    const handlers: Partial<Record<MediaSessionAction, MediaSessionActionHandler>> = { play: player.play, pause: player.pause }
    if (player.capabilities.canNext) handlers.nexttrack = nextTrack
    if (player.capabilities.canPrevious) handlers.previoustrack = previousTrack
    if (player.capabilities.canSeek) handlers.seekto = details => { if (details.seekTime != null) player.seek?.(details.seekTime) }
    for (const [action, handler] of Object.entries(handlers)) { try { navigator.mediaSession.setActionHandler(action as MediaSessionAction, handler) } catch { /* unsupported */ } }
    return () => { for (const action of Object.keys(handlers)) { try { navigator.mediaSession.setActionHandler(action as MediaSessionAction, null) } catch { /* unsupported */ } } }
  }, [activeStation.name, artist, nextTrack, player, previousTrack, thumbnail, title])

  const statusCopy = isTuning
    ? 'ट्यूनिंग...'
    : player.error?.message
      ?? (!player.isReady
          ? 'कनेक्शन तयार होत आहे...'
          : player.isBuffering
            ? '56 kbps आठवणी लोड होत आहेत...'
            : player.isPlaying
              ? 'सीडी फिरत आहे...'
              : player.playbackState === 'paused' ? 'थोडा ब्रेक.' : 'सीडी तयार आहे.')

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-[680px]">
      <div className="youtube-engine" aria-hidden="true"><YouTubePlayer containerRef={youtube.containerRef}/></div>
      <div className="mb-2 flex items-end justify-between gap-3"><StationSelector stations={availableStations} active={activeStation} onSelect={selectStation}/><div className="hidden shrink-0 items-center gap-1.5 sm:flex"><button onClick={() => setDebugOpen(true)} aria-label="Open player diagnostics" className="glass station-mode text-[#f5e8c8]/45"><Terminal size={12}/></button><button onClick={() => setShuffle(value => !value)} aria-label="Toggle shuffle" aria-pressed={shuffle} className={`glass station-mode ${shuffle ? 'text-[#e9a23b]' : 'text-[#f5e8c8]/45'}`}><Shuffle size={12}/></button><span className="glass station-mode text-[#e9a23b]"><Repeat2 size={12}/></span><div className="glass flex items-center gap-2 rounded-full px-3 py-2 font-mono text-[8px] uppercase tracking-[.12em] text-[#f5e8c8]/55"><Wifi size={11}/> radio</div></div></div>
      <div className="relative pt-[92px] sm:pt-[120px] lg:pt-[142px]"><div className="absolute left-1/2 top-0 z-20 -translate-x-1/2"><CdDisc id={currentId} title={title} artwork={thumbnail} playbackState={player.playbackState}/></div><section className="glass player-glass rounded-[22px] px-4 pb-3 pt-[78px] sm:px-7 sm:pb-4 sm:pt-[92px] lg:pt-[108px]"><TrackInfo id={currentId} title={title} artist={artist} provider="YouTube"/><div className="mt-3 sm:mt-4"><ProgressSlider disabled={!player.isReady || !player.capabilities.canSeek} currentTime={player.currentTime} duration={player.duration} onSeek={time => player.seek?.(time)}/></div><div className="mt-1 grid grid-cols-[1fr_auto_1fr] items-center sm:mt-2"><div className="hidden items-center gap-1 sm:flex"><span className="devanagari mr-1 text-[9px] text-[#f5e8c8]/35">{statusCopy}</span><button onClick={toggleFavorite} aria-label={isFavorite ? 'Remove favorite' : 'Add favorite'} className={isFavorite ? 'text-[#d99b75]' : 'text-[#f5e8c8]/40'}><Heart size={14} fill={isFavorite ? 'currentColor' : 'none'}/></button><button onClick={copyLink} aria-label="Copy song link" className="text-[#f5e8c8]/40 hover:text-[#f5e8c8]"><Link size={13}/></button></div><PlaybackControls isPlaying={player.isPlaying} isReady={player.isReady} canNext={player.capabilities.canNext} canPrevious={player.capabilities.canPrevious} onToggle={togglePlay} onNext={nextTrack} onPrevious={previousTrack}/><div className="justify-self-end"><VolumeControl disabled={!player.capabilities.canSetVolume} volume={player.volume} onVolume={value => player.setVolume?.(value)}/></div></div><div className="mt-1 flex items-center justify-center gap-3 sm:hidden"><button onClick={toggleFavorite} aria-label="Toggle favorite" className={isFavorite ? 'text-[#d99b75]' : 'text-[#f5e8c8]/40'}><Heart size={13} fill={isFavorite ? 'currentColor' : 'none'}/></button><p className="devanagari text-center text-[9px] text-[#f5e8c8]/35">{statusCopy}</p><button onClick={copyLink} aria-label="Copy song link" className="text-[#f5e8c8]/40"><Link size={12}/></button></div></section></div>
      {debugOpen && <div className="glass player-debug mt-2 rounded-2xl p-3"><div className="flex items-center justify-between"><div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[.16em] text-[#e9a23b]"><Terminal size={13}/> Player log</div><button onClick={() => setDebugOpen(false)} aria-label="Close player log" className="text-[#f5e8c8]/45"><X size={14}/></button></div><div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[8px] text-[#f5e8c8]/50"><span>{activeStation.source.provider}</span><span>{player.isReady ? 'READY' : 'NOT READY'}</span><span>{player.playbackState.toUpperCase()}</span></div><pre className="no-scrollbar mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-all rounded-xl bg-black/20 p-2 font-mono text-[8px] leading-relaxed text-[#f5e8c8]/55">{diagnostics.length ? diagnostics.slice(-30).map(item => `${item.at.slice(11, 23)} [${item.provider}] ${item.event}${item.detail ? ` ${item.detail}` : ''}`).join('\n') : 'Waiting for player events...'}</pre><button onClick={copyDiagnostics} className="mt-2 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[8px] uppercase tracking-[.12em] text-[#f5e8c8]/60 hover:bg-white/5">Copy report</button></div>}
      <AnimatePresence>{toast && <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="glass devanagari absolute bottom-[-34px] left-1/2 -translate-x-1/2 rounded-full px-3 py-1.5 text-[10px] text-[#f5e8c8]">{toast}</motion.div>}</AnimatePresence>
    </motion.div>
  )
}
