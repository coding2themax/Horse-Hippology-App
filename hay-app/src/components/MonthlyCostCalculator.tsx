import { useId, useState } from 'react'
import type { HayQuote } from '../api/hayPriceSource'
import { FORAGES, forageById, type ForageId } from '../data/forage'
import { useHayQuote } from '../hooks/useHayQuote'
import { useUserPrices } from '../hooks/useUserPrices'
import { money } from '../lib/format'

const DAYS_PER_MONTH = 30.4
const SMALL_SQUARE_LB = 60

interface FieldLimits {
  min: number
  max: number
  step: number
  /** Used while the field is blank or not a number. */
  fallback: number
}

const FIELDS = {
  horses: { min: 1, max: 100, step: 1, fallback: 1 },
  weight: { min: 200, max: 2500, step: 50, fallback: 1000 },
  intake: { min: 0.5, max: 4, step: 0.1, fallback: 2 },
  waste: { min: 0, max: 50, step: 1, fallback: 10 },
} satisfies Record<string, FieldLimits>

/**
 * Reads a number field. Blank or non-numeric input uses the fallback, so a field the
 * user is partway through editing never shows a $0 result. Out-of-range input is
 * clamped to [min, max], with `clamped` set so the field can say so.
 */
function parseField(v: string, f: FieldLimits): { value: number; clamped: boolean } {
  const x = Number(v)
  if (v.trim() === '' || !Number.isFinite(x)) return { value: f.fallback, clamped: false }
  const value = Math.min(f.max, Math.max(f.min, x))
  return { value, clamped: value !== x }
}

interface MonthlyCostCalculatorProps {
  state: string
  stateName: string
  /** The hay type picked on the dashboard; the calculator follows it whenever it changes. */
  hayTypeId: ForageId
}

export function MonthlyCostCalculator({ state, stateName, hayTypeId }: MonthlyCostCalculatorProps) {
  // Local so the calculator can also pick grass hays the dashboard doesn't list,
  // but re-synced (during render, not in an effect) when the dashboard's hay type changes.
  const [forageId, setForageId] = useState<ForageId>(hayTypeId)
  const [syncedHayTypeId, setSyncedHayTypeId] = useState(hayTypeId)
  if (syncedHayTypeId !== hayTypeId) {
    setSyncedHayTypeId(hayTypeId)
    setForageId(hayTypeId)
  }
  const [horses, setHorses] = useState('1')
  const [weight, setWeight] = useState('1000')
  const [intake, setIntake] = useState('2')
  const [waste, setWaste] = useState('10')

  const forage = forageById(forageId)
  const { quote, loading, error: quoteError } = useHayQuote(state, forageId)
  const userPrices = useUserPrices()
  const userPrice = userPrices.get(state, forageId)
  // While the price box holds an invalid draft, show no result rather than one
  // computed from the previously saved price. Tied to state + hay type, because
  // PriceField remounts (and drops its draft) when either changes.
  const priceKey = `${state}:${forageId}`
  const [invalidPriceKey, setInvalidPriceKey] = useState<string | null>(null)
  const priceDraftInvalid = invalidPriceKey === priceKey
  const price = priceDraftInvalid ? undefined : (userPrice ?? quote?.pricePerTon)

  const horseCount = Math.round(parseField(horses, FIELDS.horses).value)
  const lbPerDay =
    parseField(weight, FIELDS.weight).value *
    (parseField(intake, FIELDS.intake).value / 100) *
    (1 + parseField(waste, FIELDS.waste).value / 100)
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
          key={priceKey}
          quote={quote}
          loading={loading}
          lookupFailed={quoteError}
          userPrice={userPrice}
          onChange={(p) => userPrices.set(state, forageId, p)}
          onDraftInvalidChange={(invalid) => setInvalidPriceKey(invalid ? priceKey : null)}
        />

        <NumberField label="Horses" value={horses} onChange={setHorses} limits={FIELDS.horses} />
        <NumberField label="Average weight (lb)" value={weight} onChange={setWeight} limits={FIELDS.weight} />
        <NumberField
          label="Hay per day (% of body weight)"
          value={intake}
          onChange={setIntake}
          limits={FIELDS.intake}
          hint="Most horses eat 1.5–2.5%"
        />
        <NumberField
          label="Wasted hay (%)"
          value={waste}
          onChange={setWaste}
          limits={FIELDS.waste}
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
  /** The price lookup errored (distinct from "no USDA price for this state"). */
  lookupFailed: boolean
  userPrice: number | undefined
  onChange: (pricePerTon: number | null) => void
  /** Called with true while the typed draft isn't a usable price, false once it is (or on blur). */
  onDraftInvalidChange: (invalid: boolean) => void
}

const isValidPrice = (s: string) => {
  const v = Number(s)
  return s.trim() !== '' && Number.isFinite(v) && v > 0
}

function PriceField({
  quote,
  loading,
  lookupFailed,
  userPrice,
  onChange,
  onDraftInvalidChange,
}: PriceFieldProps) {
  const id = useId()
  const [draft, setDraft] = useState<string | null>(null)
  const shown = draft ?? (userPrice ?? quote?.pricePerTon)?.toString() ?? ''
  const draftInvalid = draft !== null && !isValidPrice(draft)

  let note: string
  if (draftInvalid) note = 'Enter a price above $0'
  else if (userPrice != null) note = 'Your price'
  else if (loading) note = 'Looking up price…'
  else if (lookupFailed) note = "Couldn't look up a price right now: enter what your seller charges"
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
          const value = e.target.value
          setDraft(value)
          const valid = isValidPrice(value)
          onDraftInvalidChange(!valid)
          if (valid) onChange(Number(value))
        }}
        onBlur={() => {
          if (draft !== null && !isValidPrice(draft)) onChange(null)
          onDraftInvalidChange(false)
          setDraft(null)
        }}
      />
      <span
        className={`small ${draftInvalid ? 'price-note-error' : userPrice != null ? 'price-note-user' : 'muted'}`}
      >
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
  limits: FieldLimits
  hint?: string
}

function NumberField({ label, value, onChange, limits, hint }: NumberFieldProps) {
  const id = useId()
  const { min, max, step } = limits
  const parsed = parseField(value, limits)
  const rangeNote = parsed.clamped
    ? `Using ${parsed.value}, the ${parsed.value === max ? 'most' : 'least'} allowed (${min}–${max})`
    : null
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
        aria-invalid={parsed.clamped || undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {rangeNote ? (
        <span className="small price-note-error">{rangeNote}</span>
      ) : (
        hint && <span className="small muted">{hint}</span>
      )}
    </div>
  )
}
