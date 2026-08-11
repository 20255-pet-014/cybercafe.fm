import { useCallback } from 'react'
import { STORAGE_KEYS } from '../lib/storage'
import type { MixCD, SavedTrack } from '../types/mix'
import { useLocalStorage } from './useLocalStorage'

export function useMixCDs() {
  const [mixes, setMixes] = useLocalStorage<MixCD[]>(STORAGE_KEYS.mixes, [])
  const createMix = useCallback((name: string, tracks: SavedTrack[]) => {
    const mix: MixCD = { id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}`, name: name.trim() || 'Untitled Mix', createdAt: Date.now(), tracks }
    setMixes(current => [mix, ...current])
    return mix
  }, [setMixes])
  const renameMix = useCallback((id: string, name: string) => setMixes(current => current.map(mix => mix.id === id ? { ...mix, name: name.trim() || mix.name } : mix)), [setMixes])
  const deleteMix = useCallback((id: string) => setMixes(current => current.filter(mix => mix.id !== id)), [setMixes])
  return { mixes, createMix, renameMix, deleteMix }
}
