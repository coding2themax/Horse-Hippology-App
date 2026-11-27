import { useEffect, useState } from 'react'
import { defaultPriceSource, type HayPriceSource, type HayQuote } from '../api/hayPriceSource'
import type { ForageId } from '../data/forage'

/** Fetches a quote from a price source; `loading` is true until it answers for this state and type. */
export function useHayQuote(
  state: string,
  forage: ForageId,
  source: HayPriceSource = defaultPriceSource,
): { quote: HayQuote | null; loading: boolean } {
  const key = `${state}:${forage}`
  const [result, setResult] = useState<{ key: string; quote: HayQuote | null } | null>(null)

  useEffect(() => {
    let alive = true
    source
      .getQuote(state, forage)
      .catch(() => null)
      .then((quote) => {
        if (alive) setResult({ key, quote })
      })
    return () => {
      alive = false
    }
  }, [key, state, forage, source])

  const fresh = result?.key === key
  return { quote: fresh ? result.quote : null, loading: !fresh }
}
