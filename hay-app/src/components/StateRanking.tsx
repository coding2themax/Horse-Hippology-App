import { LATEST_PERIOD_LONG, REPORTED, US_AVERAGE, type HayType } from '../data/hayPrices'
import { money } from '../lib/format'

interface StateRankingProps {
  hayType: HayType
  selected: string
  /** States to emphasise, e.g. neighbours of an unreported state. */
  highlighted: readonly string[]
  onSelectState: (code: string) => void
}

export function StateRanking({ hayType, selected, highlighted, onSelectState }: StateRankingProps) {
  const usValue = US_AVERAGE[hayType.id][2]
  const rows = [
    ...Object.entries(REPORTED).map(([code, s]) => ({
      code,
      name: s.name,
      value: s.prices[hayType.id][2],
    })),
    { code: 'US', name: 'U.S. average', value: usValue },
  ].sort(
    (a, b) =>
      b.value - a.value ||
      // Ties: the U.S. average goes first, then states alphabetically. Every branch
      // is symmetric, so the order is the same in every JS engine.
      (a.code === 'US' ? -1 : b.code === 'US' ? 1 : a.name.localeCompare(b.name)),
  )
  const max = Math.max(...rows.map((r) => r.value))

  return (
    <aside className="panel ranking">
      <div className="field" style={{ gap: 4 }}>
        <h3>{hayType.label} by state</h3>
        <span className="small muted">
          {LATEST_PERIOD_LONG}, $ per ton · tap a state to see its prices
        </span>
      </div>
      <div className="ranking-list">
        {rows.map((r) => {
          const width = `${((r.value / max) * 100).toFixed(1)}%`
          if (r.code === 'US') {
            return (
              <div key="US" className="rank-row rank-us">
                <span>U.S. average</span>
                <span className="rank-track">
                  <span className="rank-bar is-us" style={{ width }} />
                </span>
                <span className="rank-value">{money(r.value)}</span>
              </div>
            )
          }
          const active = r.code === selected
          const near = highlighted.includes(r.code)
          const tip = `${r.name}: ${money(r.value)} per ton, ${hayType.short}, ${LATEST_PERIOD_LONG}`
          return (
            <button
              key={r.code}
              type="button"
              className={`rank-row${active || near ? ' is-strong' : ''}`}
              aria-pressed={active}
              aria-label={tip}
              title={tip}
              onClick={() => onSelectState(r.code)}
            >
              <span className="rank-name">{r.name}</span>
              <span className="rank-track">
                <span
                  className={`rank-bar${active ? ' is-active' : near ? ' is-near' : ''}`}
                  style={{ width }}
                />
              </span>
              <span className="rank-value">{money(r.value)}</span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}
