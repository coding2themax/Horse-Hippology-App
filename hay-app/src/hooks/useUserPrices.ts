import { useCallback, useState } from 'react'
import type { ForageId } from '../data/forage'

const STORAGE_KEY = 'hay-app:user-prices:v1'

type PriceMap = Record<string, number>

const load = (): PriceMap => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    if (!parsed || typeof parsed !== 'object') return {}
    return Object.fromEntries(
      Object.entries(parsed).filter(([, v]) => typeof v === 'number' && Number.isFinite(v) && v > 0),
    ) as PriceMap
  } catch {
    return {}
  }
}

/** Per-state, per-hay-type prices ($/ton) the user typed in, remembered in this browser. */
export function useUserPrices() {
  const [prices, setPrices] = useState<PriceMap>(load)

  const update = useCallback((next: (prev: PriceMap) => PriceMap) => {
    setPrices((prev) => {
      const value = next(prev)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch {
        // Storage full or blocked: keep the price for this visit only.
      }
      return value
    })
  }, [])

  const get = useCallback(
    (state: string, forage: ForageId): number | undefined => prices[`${state}:${forage}`],
    [prices],
  )

  const set = useCallback(
    (state: string, forage: ForageId, pricePerTon: number | null) =>
      update((prev) => {
        const key = `${state}:${forage}`
        const { [key]: _removed, ...rest } = prev
        void _removed
        return pricePerTon && pricePerTon > 0 ? { ...rest, [key]: pricePerTon } : rest
      }),
    [update],
  )

  return { get, set }
}
