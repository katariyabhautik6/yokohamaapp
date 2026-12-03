import { useCallback, useEffect, useRef, useState } from 'react'
import { readJson, writeJson, type StorageKey } from '../lib/storage'

/**
 * State backed by localStorage. Invalid or corrupted stored values are
 * discarded by the optional validator and replaced with the fallback.
 */
export function usePersistentState<T>(
  key: StorageKey,
  fallback: T,
  validate?: (value: unknown) => value is T,
) {
  const [state, setState] = useState<T>(() => readJson(key, fallback, validate))
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      // Seed storage with the fallback so the demo data exists after first load.
      writeJson(key, state)
      return
    }
    writeJson(key, state)
  }, [key, state])

  const reset = useCallback(
    (next: T) => {
      setState(next)
      writeJson(key, next)
    },
    [key],
  )

  return [state, setState, reset] as const
}
