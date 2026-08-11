import { useCallback, useState } from 'react'
import { readStorage, writeStorage } from '../lib/storage'

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValueState] = useState<T>(() => readStorage(key, initialValue))
  const setValue = useCallback((next: T | ((current: T) => T)) => {
    setValueState(current => {
      const resolved = typeof next === 'function' ? (next as (current: T) => T)(current) : next
      writeStorage(key, resolved)
      return resolved
    })
  }, [key])
  return [value, setValue] as const
}
