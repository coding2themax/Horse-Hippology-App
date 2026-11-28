import { forageById, type ForageId } from '../data/forage'
import { LATEST_PERIOD, RELEASE_DATE, REPORTED, UNREPORTED, type HayTypeId } from '../data/hayPrices'

export type QuoteKind =
  /** A USDA price for exactly this hay type in this state. */
  | 'usda'
  /** A stand-in: a related USDA price (e.g. state grass average, or a nearby state). */
  | 'reference'
  /** A price the user typed in. */
  | 'user'

export interface HayQuote {
  pricePerTon: number
  low?: number
  high?: number
  kind: QuoteKind
  /** Short human label for where the number came from. */
  source: string
  asOf?: string
}

/**
 * Anything that can price hay for a state. Today that is the bundled USDA NASS
 * data; later it can be the haystack-mcp `getHayPrice` tool (see mcpQuote below).
 * Returns null when it has no price for that state and hay type.
 */
export interface HayPriceSource {
  getQuote(state: string, forage: ForageId): Promise<HayQuote | null>
}

const NASS_LABEL = `USDA NASS, ${LATEST_PERIOD}`
const NASS_AS_OF = RELEASE_DATE

const isUsdaType = (id: ForageId): id is HayTypeId => forageById(id).usda

/** USDA NASS monthly "Agricultural Prices", bundled in src/data/hayPrices.ts. */
export const nassSource: HayPriceSource = {
  async getQuote(state, forage) {
    const reported = REPORTED[state]
    if (reported) {
      if (isUsdaType(forage)) {
        return { pricePerTon: reported.prices[forage][2], kind: 'usda', source: NASS_LABEL, asOf: NASS_AS_OF }
      }
      // Grass hays: NASS's "other hay" is mostly grass, so use it as a stand-in.
      return {
        pricePerTon: reported.prices.oth[2],
        kind: 'reference',
        source: `${NASS_LABEL} grass & other hay average`,
        asOf: NASS_AS_OF,
      }
    }
    const unreported = UNREPORTED[state]
    if (!unreported) return null
    const nearCode = unreported.nearby[0]
    const near = REPORTED[nearCode]
    const type: HayTypeId = isUsdaType(forage) ? forage : 'oth'
    return {
      pricePerTon: near.prices[type][2],
      kind: 'reference',
      source: `${NASS_LABEL}, nearby ${near.name}${type === 'oth' && !isUsdaType(forage) ? ' grass & other hay average' : ''}`,
      asOf: NASS_AS_OF,
    }
  },
}

/**
 * Tries each source in order and returns the first USDA match; if none has an
 * exact match, returns the first stand-in. Put the MCP source ahead of NASS
 * once it is wired up.
 *
 * A source that throws (e.g. a network failure) is skipped so later sources still
 * get a chance. If nothing returned a price and at least one source failed, the
 * error is rethrown, so callers can tell "lookup failed" apart from "no price".
 */
export const firstOf = (...sources: HayPriceSource[]): HayPriceSource => ({
  async getQuote(state, forage) {
    let fallback: HayQuote | null = null
    let failure: unknown = null
    for (const s of sources) {
      let q: HayQuote | null
      try {
        q = await s.getQuote(state, forage)
      } catch (err) {
        failure ??= err
        continue
      }
      if (q?.kind === 'usda') return q
      fallback ??= q
    }
    if (fallback === null && failure !== null) throw failure
    return fallback
  },
})

export const defaultPriceSource: HayPriceSource = firstOf(nassSource)

// ---------------------------------------------------------------------------
// haystack-mcp `getHayPrice` — response shape mirrors GetHayPriceResponse.java.
// The MCP tool is keyed by USDA AMS market region, not state, so a state→region
// mapping is needed when this source is added.
// ---------------------------------------------------------------------------

export interface McpPriceEntry {
  quality_grade: string
  price_low: number | null
  price_high: number | null
  price_avg: number | null
  unit: string
  basis: string
  form: string
}

export interface McpHayPriceResponse {
  query: { region: string; hay_type: string | null; as_of_date: string | null }
  report_source: string
  report_date: string
  prices: McpPriceEntry[]
  notes: string | null
  data_freshness_warning: string | null
}

/** Turns a getHayPrice response into a quote, or null if it has no per-ton price. */
export const mcpQuote = (res: McpHayPriceResponse): HayQuote | null => {
  const perTon = res.prices.filter((p) => p.unit.toLowerCase() === 'ton' && p.price_avg != null)
  if (perTon.length === 0) return null
  const avgs = perTon.map((p) => p.price_avg as number)
  const lows = perTon.map((p) => p.price_low ?? (p.price_avg as number))
  const highs = perTon.map((p) => p.price_high ?? (p.price_avg as number))
  return {
    pricePerTon: avgs.reduce((a, b) => a + b, 0) / avgs.length,
    low: Math.min(...lows),
    high: Math.max(...highs),
    kind: 'usda',
    source: `${res.report_source} (${res.query.region})`,
    asOf: res.report_date,
  }
}
