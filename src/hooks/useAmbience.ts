import { useCallback, useEffect, useMemo, useRef } from 'react'
import { STORAGE_KEYS } from '../lib/storage'
import { useLocalStorage } from './useLocalStorage'

export type AmbienceLayerId = 'rain' | 'fan' | 'keyboard' | 'room'
type LayerSetting = { enabled: boolean; volume: number }
export type AmbienceSettings = { enabled: boolean; masterVolume: number; layers: Record<AmbienceLayerId, LayerSetting> }

const defaults: AmbienceSettings = {
  enabled: false,
  masterVolume: .35,
  layers: {
    rain: { enabled: false, volume: .45 },
    fan: { enabled: false, volume: .25 },
    keyboard: { enabled: false, volume: .25 },
    room: { enabled: false, volume: .3 },
  },
}

type LayerNodes = { gain: GainNode; stop: () => void }

function noiseBuffer(context: AudioContext) {
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
  const data = buffer.getChannelData(0)
  for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1
  return buffer
}

function createNoiseLayer(context: AudioContext, kind: 'rain' | 'room'): LayerNodes {
  const source = context.createBufferSource()
  source.buffer = noiseBuffer(context)
  source.loop = true
  const filter = context.createBiquadFilter()
  filter.type = kind === 'rain' ? 'highpass' : 'lowpass'
  filter.frequency.value = kind === 'rain' ? 900 : 650
  const gain = context.createGain()
  gain.gain.value = 0
  source.connect(filter).connect(gain).connect(context.destination)
  source.start()
  return { gain, stop: () => source.stop() }
}

function createFanLayer(context: AudioContext): LayerNodes {
  const oscillator = context.createOscillator()
  const filter = context.createBiquadFilter()
  const gain = context.createGain()
  gain.gain.value = 0
  oscillator.type = 'sine'
  oscillator.frequency.value = 58
  filter.type = 'lowpass'
  filter.frequency.value = 180
  oscillator.connect(filter).connect(gain).connect(context.destination)
  oscillator.start()
  return { gain, stop: () => oscillator.stop() }
}

function createKeyboardLayer(context: AudioContext): LayerNodes {
  const gain = context.createGain()
  gain.gain.value = 0
  gain.connect(context.destination)
  const timer = window.setInterval(() => {
    if (Math.random() > .72) return
    const click = context.createOscillator()
    const clickGain = context.createGain()
    click.type = 'square'
    click.frequency.value = 650 + Math.random() * 500
    clickGain.gain.setValueAtTime(.08, context.currentTime)
    clickGain.gain.exponentialRampToValueAtTime(.0001, context.currentTime + .025)
    click.connect(clickGain).connect(gain)
    click.start()
    click.stop(context.currentTime + .03)
  }, 130)
  return { gain, stop: () => window.clearInterval(timer) }
}

export function useAmbience() {
  const [stored, setSettings] = useLocalStorage<AmbienceSettings>(STORAGE_KEYS.ambience, defaults)
  const settings = useMemo<AmbienceSettings>(() => ({
    ...defaults,
    ...stored,
    layers: Object.fromEntries((Object.keys(defaults.layers) as AmbienceLayerId[]).map(id => [id, { ...defaults.layers[id], ...stored.layers?.[id] }])) as AmbienceSettings['layers'],
  }), [stored])
  const contextRef = useRef<AudioContext | null>(null)
  const nodesRef = useRef<Partial<Record<AmbienceLayerId, LayerNodes>>>({})

  const sync = useCallback((next: AmbienceSettings) => {
    const context = contextRef.current ?? new AudioContext()
    contextRef.current = context
    void context.resume()
    for (const id of Object.keys(next.layers) as AmbienceLayerId[]) {
      const layer = next.layers[id]
      let nodes = nodesRef.current[id]
      if (next.enabled && layer.enabled && !nodes) {
        nodes = id === 'fan' ? createFanLayer(context) : id === 'keyboard' ? createKeyboardLayer(context) : createNoiseLayer(context, id)
        nodesRef.current[id] = nodes
      }
      if (nodes) nodes.gain.gain.setTargetAtTime(next.enabled && layer.enabled ? next.masterVolume * layer.volume : 0, context.currentTime, .04)
    }
  }, [])

  const update = useCallback((updater: (current: AmbienceSettings) => AmbienceSettings) => {
    const next = updater(settings)
    setSettings(next)
    sync(next)
  }, [setSettings, settings, sync])
  const toggleMaster = useCallback(() => update(current => ({ ...current, enabled: !current.enabled })), [update])
  const setMasterVolume = useCallback((volume: number) => update(current => ({ ...current, masterVolume: volume })), [update])
  const toggleLayer = useCallback((id: AmbienceLayerId) => update(current => ({ ...current, enabled: true, layers: { ...current.layers, [id]: { ...current.layers[id], enabled: !current.layers[id].enabled } } })), [update])
  const setLayerVolume = useCallback((id: AmbienceLayerId, volume: number) => update(current => ({ ...current, layers: { ...current.layers, [id]: { ...current.layers[id], volume } } })), [update])

  useEffect(() => () => {
    Object.values(nodesRef.current).forEach(nodes => nodes?.stop())
    void contextRef.current?.close()
  }, [])

  return { settings, toggleMaster, setMasterVolume, toggleLayer, setLayerVolume }
}
