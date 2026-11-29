import { HAY_TYPES, REPORTED, UNREPORTED, type HayTypeId } from '../data/hayPrices'

const STATE_OPTIONS = [
  ...Object.entries(REPORTED).map(([code, s]) => ({ code, label: s.name })),
  ...Object.entries(UNREPORTED).map(([code, s]) => ({
    code,
    label: `${s.name} (no USDA monthly price)`,
  })),
].sort((a, b) => a.label.localeCompare(b.label))

interface ControlsProps {
  state: string
  hayType: HayTypeId
  onStateChange: (code: string) => void
  onHayTypeChange: (id: HayTypeId) => void
}

export function Controls({ state, hayType, onStateChange, onHayTypeChange }: ControlsProps) {
  return (
    <section className="controls">
      <div className="field field-grow">
        <label htmlFor="state" className="field-label">
          State
        </label>
        <select
          id="state"
          className="select"
          value={state}
          onChange={(e) => onStateChange(e.target.value)}
        >
          {STATE_OPTIONS.map((o) => (
            <option key={o.code} value={o.code}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <span className="field-label">Hay type</span>
        <HayTypeToggle value={hayType} onChange={onHayTypeChange} />
      </div>
    </section>
  )
}

interface HayTypeToggleProps {
  value: HayTypeId
  onChange: (id: HayTypeId) => void
}

export function HayTypeToggle({ value, onChange }: HayTypeToggleProps) {
  return (
    <div role="group" aria-label="Hay type" className="segmented">
      {HAY_TYPES.map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={t.id === value}
          onClick={() => onChange(t.id)}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
