import { useState } from 'react'
import { Controls } from './components/Controls'
import { MonthlyCostCalculator } from './components/MonthlyCostCalculator'
import { ReportedStateView } from './components/ReportedStateView'
import { StateRanking } from './components/StateRanking'
import { UnreportedStateView } from './components/UnreportedStateView'
import {
  HAY_TYPES,
  LATEST_PERIOD,
  LATEST_PERIOD_LONG,
  RELEASE_DAY,
  RELEASE_MONTH,
  REPORTED,
  SOURCE_URL,
  UNREPORTED,
  type HayTypeId,
} from './data/hayPrices'
import { money } from './lib/format'
import './App.css'

interface AppProps {
  defaultState?: string
}

function App({ defaultState = 'AZ' }: AppProps) {
  const initial = defaultState.toUpperCase()
  const [stateCode, setStateCode] = useState(
    REPORTED[initial] || UNREPORTED[initial] ? initial : 'AZ',
  )
  const [hayTypeId, setHayTypeId] = useState<HayTypeId>('all')

  const hayType = HAY_TYPES.find((t) => t.id === hayTypeId) ?? HAY_TYPES[0]
  const reported = REPORTED[stateCode]
  const unreported = UNREPORTED[stateCode]
  const stateName = reported?.name ?? unreported?.name ?? stateCode
  const subtitle = reported
    ? `${LATEST_PERIOD} · ${hayType.label} ${money(reported.prices[hayType.id][2])}/ton`
    : 'Not in the USDA monthly survey'

  return (
    <div className="page">
      <div className="container">
        <header className="header">
          <div className="header-main">
            <div className="header-kicker">Hay prices for horse owners</div>
            <h1 className="display">Hay Price Dashboard</h1>
            <p className="muted">
              Budgeting for your horse's hay? Pick your state to see what hay is going for, per ton
              and per bale, compared with last month, last year and the U.S. average.
            </p>
          </div>
          <div className="header-meta muted">
            {LATEST_PERIOD_LONG} USDA prices
            <br />
            Updated {RELEASE_DAY}
          </div>
        </header>

        <Controls
          state={stateCode}
          hayType={hayTypeId}
          onStateChange={setStateCode}
          onHayTypeChange={setHayTypeId}
        />

        <div className="layout">
          <main className="main">
            <div className="state-title">
              <h2 className="display">{stateName}</h2>
              <span className="muted" style={{ fontSize: 14 }}>
                {subtitle}
              </span>
            </div>
            {reported && (
              <ReportedStateView
                code={stateCode}
                state={reported}
                hayType={hayType}
                onHayTypeChange={setHayTypeId}
              />
            )}
            {unreported && (
              <UnreportedStateView
                state={unreported}
                hayType={hayType}
                onSelectState={setStateCode}
              />
            )}
            <MonthlyCostCalculator
              state={stateCode}
              stateName={stateName}
              hayTypeId={hayTypeId}
            />
          </main>
          <StateRanking
            hayType={hayType}
            selected={stateCode}
            highlighted={unreported?.nearby ?? []}
            onSelectState={setStateCode}
          />
        </div>

        <footer className="footer muted">
          <p className="footer-disclaimer">
            <strong>
              These are state averages, not what your feed store or local grower will charge.
            </strong>{' '}
            Prices vary with quality, cutting, bale size and delivery, so call a few sellers before
            you stock up.
          </p>
          Source: USDA National Agricultural Statistics Service,{' '}
          <a href={SOURCE_URL}>Agricultural Prices ({RELEASE_MONTH})</a>, tables “Prices Received for
          Hay by Type” and “Prices Received for Premium and Supreme Alfalfa Hay.” USDA prices are
          what farmers receive when they sell baled hay, so what you pay at a barn, feed store or
          with delivery is usually higher. Per-bale figures are estimates, not USDA numbers.
        </footer>
      </div>
    </div>
  )
}

export default App
