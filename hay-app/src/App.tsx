import { useState } from 'react'
import { Controls } from './components/Controls'
import { ReportedStateView } from './components/ReportedStateView'
import { StateRanking } from './components/StateRanking'
import { UnreportedStateView } from './components/UnreportedStateView'
import { HAY_TYPES, REPORTED, SOURCE_URL, UNREPORTED, type HayTypeId } from './data/hayPrices'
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
    ? `Sep 2026 · ${hayType.label} ${money(reported.prices[hayType.id][2])}/ton`
    : 'Not in the USDA monthly survey'

  return (
    <div className="page">
      <div className="container">
        <header className="header">
          <div className="header-main">
            <div className="header-kicker">USDA prices received by farmers</div>
            <h1 className="display">Hay Price Dashboard</h1>
            <p className="muted">
              Pick a state to see what hay is selling for there, in dollars per ton, compared with
              last month, last year and the U.S. average.
            </p>
          </div>
          <div className="header-meta muted">
            September 2026 prices
            <br />
            NASS Agricultural Prices, released Oct 30, 2026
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
            <strong>These are state averages, not store prices.</strong> What you pay will vary by
            feed store, region, hay quality, bale size and delivery, so check with local sellers
            before you buy.
          </p>
          Source: USDA National Agricultural Statistics Service,{' '}
          <a href={SOURCE_URL}>Agricultural Prices (October 2026)</a>, tables “Prices Received for
          Hay by Type” and “Prices Received for Premium and Supreme Alfalfa Hay.” Prices are monthly
          averages received by farmers for baled hay, so delivered or retail prices are usually
          higher. Per-bale figures are estimates, not USDA numbers.
        </footer>
      </div>
    </div>
  )
}

export default App
