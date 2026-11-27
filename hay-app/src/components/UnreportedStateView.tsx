import { REPORTED, type HayType, type UnreportedState } from '../data/hayPrices'
import { money } from '../lib/format'

interface UnreportedStateViewProps {
  state: UnreportedState
  hayType: HayType
  onSelectState: (code: string) => void
}

export function UnreportedStateView({ state, hayType, onSelectState }: UnreportedStateViewProps) {
  return (
    <>
      <div className="panel notice" style={{ padding: 22, gap: 10 }}>
        <h3>USDA doesn't publish a monthly hay price for {state.name}</h3>
        <p>
          NASS tracks monthly prices in the 27 largest hay-producing states. The closest reporting
          states below are a reasonable starting point; freight usually adds to the price once hay
          crosses state lines.
        </p>
      </div>
      <div className="nearby-grid">
        {state.nearby.map((code) => {
          const r = REPORTED[code]
          return (
            <button
              key={code}
              type="button"
              className="nearby-card"
              onClick={() => onSelectState(code)}
            >
              <span className="eyebrow">Nearby · {r.name}</span>
              <span className="price display">
                {money(r.prices[hayType.id][2])}
                <span className="unit"> /ton {hayType.short}</span>
              </span>
              <span style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>
                All {money(r.prices.all[2])} · Alfalfa {money(r.prices.alf[2])} · Other{' '}
                {money(r.prices.oth[2])}
              </span>
              <span className="nearby-link">View {r.name} →</span>
            </button>
          )
        })}
      </div>
    </>
  )
}
