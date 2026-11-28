import { useEffect, useState } from 'react'
import { defaultPriceSource, type HayPriceSource, type HayQuote } from '../api/hayPriceSource'
import type { ForageId } from '../data/forage'

export interface HayQuoteResult {
  /** The quote, or null when there is none (yet, or at all). */
  quote: HayQuote | null
  /** True until the source answers for this state and hay type. */
  loading: boolean
  /** True when the lookup failed, as opposed to the source having no price (`quote: null`). */
  error: boolean
}

/**
 * Fetches a quote from a price source.
 *
 * `source` must be a stable reference (a module-level constant or a `useMemo`'d value):
 * it is an effect dependency, so passing a new object on every render refetches on every render.
 */
export function useHayQuote(
  state: string,
  forage: ForageId,
  source: HayPriceSource = defaultPriceSource,
): HayQuoteResult {
  const key = `${state}:${forage}`
  const [result, setResult] = useState<{ key: string; quote: HayQuote | null; error: boolean } | null>(null)

  useEffect(() => {
    let alive = true
    source.getQuote(state, forage).then(
      (quote) => {
        if (alive) setResult({ key, quote, error: false })
      },
      () => {
        if (alive) setResult({ key, quote: null, error: true })
      },
    )
    return () => {
      alive = false
    }
  }, [key, state, forage, source])

  const fresh = result?.key === key
  return {
    quote: fresh ? result.quote : null,
    loading: !fresh,
    error: fresh ? result.error : false,
  }
}
