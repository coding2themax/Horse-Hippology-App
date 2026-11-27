import { useId, useState } from 'react'
import type { HayQuote } from '../api/hayPriceSource'
import { FORAGES, forageById, type ForageId } from '../data/forage'
import { useHayQuote } from '../hooks/useHayQuote'
import { useUserPrices } from '../hooks/useUserPrices'
import { money } from '../lib/format'

const DAYS_PER_MONTH = 30.4
const SMALL_SQUARE_LB = 60

interface MonthlyCostCalculatorProps {
  state: string
  stateName: string
  initialForage: ForageId
}

export function MonthlyCostCalculator({ state, stateName, initialForage }: MonthlyCostCalculatorProps) {
  const [forageId, setForageId] = useState<ForageId>(initialForage)
  const [horses, setHorses] = useState('1')
  const [weight, setWeight] = useState('1000')
  const [intake, setIntake] = useState('2')
  const [waste, setWaste] = useState('10')

  const forage = forageById(forageId)
  const { quote, loading } = useHayQuote(state, forageId)
  const userPrices = useUserPrices()
  const userPrice = userPrices.get(state, forageId)
  const price = userPrice ?? quote?.pricePerTon

  const n = (v: string, fallback: number) => {
    const x = Number(v)
    return Number.isFinite(x) && x >= 0 ? x : fallback
  }
  const horseCount = Math.max(1, Math.round(n(horses, 1)))
  const lbPerDay = n(weight, 1000) * (n(intake, 2) / 100) * (1 + n(waste, 10) / 100)
  const lbPerMonth = lbPerDay * DAYS_PER_MONTH
  const tonsPerMonth = lbPerMonth / 2000
  const perHorse = price != null ? tonsPerMonth * price : null

  const forageSelectId = useId()

  return (
    <section className="panel calc" aria-labelledby="calc-heading">
      <div className="panel-head">
        <h3 id="calc-heading">Monthly hay cost per horse</h3>
        <span className="small muted">{stateName} · change any number to match your barn</span>
      </div>

      <div className="calc-grid">
        <div className="field calc-wide">
          <label htmlFor={forageSelectId} className="field-label">
            Hay type
          </label>
          <select
            id={forageSelectId}
            className="select"
            value={forageId}
            onChange={(e) => setForageId(e.target.value as ForageId)}
          >
            <optgroup label="USDA monthly prices">
              {FORAGES.filter((f) => f.usda).map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="Grass hays">
              {FORAGES.filter((f) => !f.usda).map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </optgroup>
          </select>
          <span className="small muted">{forage.description}</span>
        </div>

        <PriceField
          key={`${state}:${forageId}`}
          quote={quote}
          loading={loading}
          userPrice={userPrice}
          onChange={(p) => userPrices.set(state, forageId, p)}
        />

        <NumberField label="Horses" value={horses} onChange={setHorses} min={1} max={100} step={1} />
        <NumberField label="Average weight (lb)" value={weight} onChange={setWeight} min={200} max={2500} step={50} />
        <NumberField
          label="Hay per day (% of body weight)"
          value={intake}
          onChange={setIntake}
          min={0.5}
          max={4}
          step={0.1}
          hint="Most horses eat 1.5–2.5%"
        />
        <NumberField
          label="Wasted hay (%)"
          value={waste}
          onChange={setWaste}
          min={0}
          max={50}
          step={1}
          hint="Hay nets and feeders cut waste"
        />
      </div>

      <div className="calc-results" aria-live="polite">
        <div className="calc-result">
          <span className="eyebrow">Per horse</span>
          <span className="calc-big display">
            {perHorse != null ? money(perHorse) : '—'}
            <span className="unit"> /month</span>
          </span>
        </div>
        {horseCount > 1 && (
          <div className="calc-result">
            <span className="eyebrow">All {horseCount} horses</span>
            <span className="calc-big display">
              {perHorse != null ? money(perHorse * horseCount) : '—'}
              <span className="unit"> /month</span>
            </span>
          </div>
        )}
        <div className="calc-result calc-detail">
          <span>~{Math.round(lbPerDay)} lb of hay a day per horse, waste included</span>
          <span>
            ~{tonsPerMonth.toFixed(2)} tons, or ~{Math.ceil(lbPerMonth / SMALL_SQUARE_LB)} small squares (
            {SMALL_SQUARE_LB} lb), per horse per month
          </span>
        </div>
      </div>
      <p className="small muted">
        A rough budget, not feeding advice. Pasture, grain, a horse's workload and your vet's
        advice all change how much hay a horse needs.
      </p>
    </section>
  )
}

interface PriceFieldProps {
  quote: HayQuote | null
  loading: boolean
  userPrice: number | undefined
  onChange: (pricePerTon: number | null) => void
}

function PriceField({ quote, loading, userPrice, onChange }: PriceFieldProps) {
  const id = useId()
  const [draft, setDraft] = useState<string | null>(null)
  const shown = draft ?? (userPrice ?? quote?.pricePerTon)?.toString() ?? ''

  let note: string
  if (userPrice != null) note = 'Your price'
  else if (loading) note = 'Looking up price…'
  else if (!quote) note = 'No USDA price here: enter what your seller charges'
  else if (quote.kind === 'reference') note = `Starting point: ${quote.source}. Enter your seller's price.`
  else note = quote.source

  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        Price per ton ($)
      </label>
      <input
        id={id}
        className="input"
        type="number"
        inputMode="decimal"
        min={1}
        step={5}
        value={shown}
        placeholder="e.g. 250"
        onChange={(e) => {
          setDraft(e.target.value)
          const v = Number(e.target.value)
          if (e.target.value !== '' && Number.isFinite(v) && v > 0) onChange(v)
        }}
        onBlur={() => {
          if (draft !== null) {
            const v = Number(draft)
            if (draft === '' || !Number.isFinite(v) || v <= 0) onChange(null)
          }
          setDraft(null)
        }}
      />
      <span className={`small ${userPrice != null ? 'price-note-user' : 'muted'}`}>
        {note}
        {userPrice != null && quote && (
          <>
            {' · '}
            <button type="button" className="link-button" onClick={() => onChange(null)}>
              Use USDA {quote.kind === 'reference' ? 'estimate' : 'price'} ({money(quote.pricePerTon)})
            </button>
          </>
        )}
      </span>
    </div>
  )
}

interface NumberFieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  min: number
  max: number
  step: number
  hint?: string
}

function NumberField({ label, value, onChange, min, max, step, hint }: NumberFieldProps) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        className="input"
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint && <span className="small muted">{hint}</span>}
    </div>
  )
}
