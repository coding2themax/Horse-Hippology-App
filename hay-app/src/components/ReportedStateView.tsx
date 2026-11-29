import {
  BALES,
  HAY_TYPES,
  PERIODS,
  PREMIUM,
  US_AVERAGE,
  type HayType,
  type HayTypeId,
  type ReportedState,
  type Series,
} from '../data/hayPrices'
import { delta, money, pricePerBale, trend } from '../lib/format'

interface ReportedStateViewProps {
  code: string
  state: ReportedState
  hayType: HayType
  onHayTypeChange: (id: HayTypeId) => void
}

export function ReportedStateView({ code, state, hayType, onHayTypeChange }: ReportedStateViewProps) {
  const selected = state.prices[hayType.id][2]
  const premium = PREMIUM[code]

  return (
    <>
      <div className="card-grid">
        {HAY_TYPES.map((t) => (
          <PriceCard
            key={t.id}
            label={t.label}
            series={state.prices[t.id]}
            usSeries={US_AVERAGE[t.id]}
            active={t.id === hayType.id}
            onSelect={() => onHayTypeChange(t.id)}
          />
        ))}
      </div>
      {premium && <PremiumCard series={premium} />}
      <BaleEstimates typeLabel={hayType.label} pricePerTon={selected} />
      <PriceHistory stateName={state.name} prices={state.prices} />
    </>
  )
}

function TrendLine({ cur, prev, label }: { cur: number; prev: number; label: string }) {
  return <span className={`trend-${trend(cur, prev)}`}>{delta(cur, prev, label)}</span>
}

interface PriceCardProps {
  label: string
  series: Series
  usSeries: Series
  active: boolean
  onSelect: () => void
}

export function PriceCard({ label, series, usSeries, active, onSelect }: PriceCardProps) {
  const [lastYear, lastMonth, now] = series
  const us = usSeries[2]
  const gap = now - us
  const vsUs =
    gap === 0
      ? `Same as U.S. avg (${money(us)})`
      : `${money(Math.abs(gap))} ${gap > 0 ? 'above' : 'below'} U.S. avg (${money(us)})`

  return (
    <button type="button" className="price-card" aria-pressed={active} onClick={onSelect}>
      <span className="eyebrow">{label}</span>
      <span className="price display">
        {money(now)}
        <span className="unit"> /ton</span>
      </span>
      <span className="price-card-deltas">
        <TrendLine cur={now} prev={lastMonth} label={PERIODS[1]} />
        <TrendLine cur={now} prev={lastYear} label={PERIODS[0]} />
        <span className="muted">{vsUs}</span>
      </span>
    </button>
  )
}

export function PremiumCard({ series }: { series: Series }) {
  const [lastYear, lastMonth, now] = series
  return (
    <div className="premium">
      <div className="field" style={{ gap: 4 }}>
        <span style={{ fontSize: 15, fontWeight: 600 }}>Premium &amp; Supreme alfalfa</span>
        <span className="small muted">Top-grade, leafy alfalfa, tracked in 8 states</span>
      </div>
      <div style={{ display: 'flex', gap: 24, alignItems: 'baseline', flexWrap: 'wrap' }}>
        <span className="premium-price display">
          {money(now)}
          <span className="unit" style={{ fontSize: 14 }}>
            {' '}
            /ton
          </span>
        </span>
        <span style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>
          {delta(now, lastMonth, PERIODS[1])} · {delta(now, lastYear, PERIODS[0])}
        </span>
      </div>
    </div>
  )
}

export function BaleEstimates({ typeLabel, pricePerTon }: { typeLabel: string; pricePerTon: number }) {
  return (
    <div className="panel">
      <div className="panel-head">
        <h3>What that means per bale</h3>
        <span className="small muted">
          {typeLabel} at {money(pricePerTon)}/ton · based on typical bale weights
        </span>
      </div>
      <div className="bale-grid">
        {BALES.map((b) => (
          <div key={b.label} className="bale">
            <span style={{ fontSize: 14, fontWeight: 600 }}>{b.label}</span>
            <span className="small muted">~{b.weight.toLocaleString('en-US')} lb</span>
            <span className="bale-price display">{pricePerBale(pricePerTon, b.weight)}</span>
          </div>
        ))}
      </div>
      <p className="small muted">
        Bale weights vary by baler, moisture and cutting. Weigh a few of yours for a closer number.
        Your feed store's price will differ: ask local sellers for current prices. Most horse
        owners buy small squares; rounds work best for turnout feeding with a hay net or feeder.
      </p>
    </div>
  )
}

export function PriceHistory({
  stateName,
  prices,
}: {
  stateName: string
  prices: Record<HayTypeId, Series>
}) {
  return (
    <div className="panel" style={{ gap: 12 }}>
      <h3>Price history for {stateName}</h3>
      <div className="table-scroll">
        <table className="history">
          <thead>
            <tr>
              <th scope="col">$ per ton</th>
              {PERIODS.map((p) => (
                <th key={p} scope="col">
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HAY_TYPES.map((t) => (
              <tr key={t.id}>
                <th scope="row">{t.label}</th>
                {prices[t.id].map((v, i) => (
                  <td key={PERIODS[i]}>{money(v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
