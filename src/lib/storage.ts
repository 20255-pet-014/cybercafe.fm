export const STORAGE_KEYS = {
  favorites: 'cybercafe:favorites',
  mixes: 'cybercafe:mixes',
  ambience: 'cybercafe:ambience',
  lastStation: 'cybercafe:lastStation',
  stationPosition: 'cybercafe:stationPosition',
  volume: 'cybercafe:volume',
  shuffle: 'cybercafe:shuffle',
  crtMode: 'cybercafe:crtMode',
  roomLight: 'cybercafe:roomLight',
  sessionStart: 'cybercafe:sessionStart',
} as const

export function readStorage<T>(key: string, fallback: T): T {
  try { const value = window.localStorage.getItem(key); return value == null ? fallback : JSON.parse(value) as T } catch { return fallback }
}

export function readStorageString(key: string, fallback = '') {
  try {
    const value = window.localStorage.getItem(key)
    if (value == null) return fallback
    try { const parsed: unknown = JSON.parse(value); return typeof parsed === 'string' ? parsed : value } catch { return value }
  } catch { return fallback }
}

export function writeStorage(key: string, value: unknown) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); return true } catch { return false }
}
