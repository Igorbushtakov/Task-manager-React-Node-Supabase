import { useCallback, useState } from 'react'

/** useState that survives reloads. Falls back to memory if storage is unavailable or corrupt. */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? initial : (JSON.parse(raw) as T)
    } catch {
      return initial
    }
  })

  const update = useCallback(
    (next: T | ((current: T) => T)) => {
      setValue((current) => {
        const resolved = typeof next === 'function' ? (next as (current: T) => T)(current) : next
        try {
          localStorage.setItem(key, JSON.stringify(resolved))
        } catch {
          // Ignore: the value still lives in state.
        }
        return resolved
      })
    },
    [key]
  )

  return [value, update] as const
}
