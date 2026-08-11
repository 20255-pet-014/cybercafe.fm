import { useCallback, useEffect, useReducer } from 'react'
import { tracks } from '../../data/tracks'

export type PlayerState = { isPlaying: boolean; currentTrackIndex: number; currentTime: number; duration: number; volume: number }
type Action = { type: 'toggle' } | { type: 'next' } | { type: 'previous' } | { type: 'track'; index: number } | { type: 'seek'; time: number } | { type: 'volume'; volume: number } | { type: 'tick' }

const initialState: PlayerState = { isPlaying: true, currentTrackIndex: 2, currentTime: 87, duration: tracks[2].duration, volume: 68 }

function reducer(state: PlayerState, action: Action): PlayerState {
  const choose = (index: number) => ({ ...state, currentTrackIndex: index, currentTime: 0, duration: tracks[index].duration })
  switch (action.type) {
    case 'toggle': return { ...state, isPlaying: !state.isPlaying }
    case 'next': return choose((state.currentTrackIndex + 1) % tracks.length)
    case 'previous': return choose((state.currentTrackIndex - 1 + tracks.length) % tracks.length)
    case 'track': return choose(action.index)
    case 'seek': return { ...state, currentTime: Math.max(0, Math.min(action.time, state.duration)) }
    case 'volume': return { ...state, volume: action.volume }
    case 'tick': return { ...state, currentTime: state.currentTime >= state.duration ? 0 : state.currentTime + 1 }
  }
}

export function usePlayerState() {
  const [state, dispatch] = useReducer(reducer, initialState)
  useEffect(() => { if (!state.isPlaying) return; const timer = window.setInterval(() => dispatch({ type: 'tick' }), 1000); return () => clearInterval(timer) }, [state.isPlaying])
  return {
    state,
    track: tracks[state.currentTrackIndex],
    play: useCallback(() => { if (!state.isPlaying) dispatch({ type: 'toggle' }) }, [state.isPlaying]),
    pause: useCallback(() => { if (state.isPlaying) dispatch({ type: 'toggle' }) }, [state.isPlaying]),
    togglePlay: useCallback(() => dispatch({ type: 'toggle' }), []),
    nextTrack: useCallback(() => dispatch({ type: 'next' }), []),
    previousTrack: useCallback(() => dispatch({ type: 'previous' }), []),
    selectTrack: useCallback((index: number) => dispatch({ type: 'track', index }), []),
    seek: useCallback((time: number) => dispatch({ type: 'seek', time }), []),
    setVolume: useCallback((volume: number) => dispatch({ type: 'volume', volume }), []),
  }
}
