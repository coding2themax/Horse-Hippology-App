// USDA NASS "Agricultural Prices" monthly release. Which months and release these
// numbers are from is set once in PERIOD_MONTHS and RELEASE_DATE below.
// Each series is [same month last year, last month, latest month] in dollars per ton.

export type Series = readonly [number, number, number]

export type HayTypeId = 'all' | 'alf' | 'oth'

export interface HayType {
  id: HayTypeId
  label: string
  short: string
}

export const HAY_TYPES: readonly HayType[] = [
  { id: 'all', label: 'All hay', short: 'all hay' },
  { id: 'alf', label: 'Alfalfa', short: 'alfalfa' },
  { id: 'oth', label: 'Grass & other hay', short: 'grass & other hay' },
]

// --- Dates: update these (and the numbers below) when refreshing the data. ---
// Every period and release label in the UI is derived from them.

/** Month each Series entry covers: [same month last year, last month, latest month]. */
const PERIOD_MONTHS = [
  { year: 2025, month: 9 },
  { year: 2026, month: 8 },
  { year: 2026, month: 9 },
] as const

/** Publication date of the USDA "Agricultural Prices" release these numbers come from. */
export const RELEASE_DATE = '2026-10-30'

const monthLabel = ({ year, month }: { year: number; month: number }, style: 'short' | 'long') =>
  new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-US', {
    month: style,
    year: 'numeric',
    timeZone: 'UTC',
  })

const [yearAgo, lastMonth, latest] = PERIOD_MONTHS

/** Short labels for each Series entry, e.g. ['Sep 2025', 'Aug 2026', 'Sep 2026']. */
export const PERIODS = [
  monthLabel(yearAgo, 'short'),
  monthLabel(lastMonth, 'short'),
  monthLabel(latest, 'short'),
] as const

/** The latest month's prices, e.g. 'Sep 2026'. */
export const LATEST_PERIOD = PERIODS[2]
/** The latest month's prices, spelled out, e.g. 'September 2026'. */
export const LATEST_PERIOD_LONG = monthLabel(latest, 'long')

const release = new Date(`${RELEASE_DATE}T00:00:00Z`)
/** Release month, e.g. 'October 2026'. */
export const RELEASE_MONTH = monthLabel(
  { year: release.getUTCFullYear(), month: release.getUTCMonth() + 1 },
  'long',
)
/** Release day, e.g. 'Oct 30, 2026'. */
export const RELEASE_DAY = release.toLocaleDateString('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

export interface ReportedState {
  name: string
  prices: Record<HayTypeId, Series>
}

const s = (name: string, all: Series, alf: Series, oth: Series): ReportedState => ({
  name,
  prices: { all, alf, oth },
})

export const REPORTED: Record<string, ReportedState> = {
  AZ: s('Arizona', [180, 210, 210], [180, 210, 210], [145, 180, 175]),
  CA: s('California', [222, 226, 224], [230, 235, 230], [190, 200, 205]),
  CO: s('Colorado', [169, 231, 238], [170, 235, 245], [155, 180, 190]),
  ID: s('Idaho', [158, 208, 207], [155, 210, 210], [180, 185, 185]),
  IL: s('Illinois', [145, 149, 153], [160, 175, 175], [110, 100, 100]),
  IA: s('Iowa', [102, 126, 135], [105, 131, 142], [92, 109, 112]),
  KS: s('Kansas', [116, 123, 119], [123, 127, 128], [103, 105, 106]),
  KY: s('Kentucky', [210, 231, 227], [235, 260, 250], [190, 205, 210]),
  MI: s('Michigan', [149, 162, 166], [160, 170, 180], [130, 145, 140]),
  MN: s('Minnesota', [93, 113, 126], [109, 145, 155], [71, 81, 81]),
  MO: s('Missouri', [122, 107, 106], [170, 180, 180], [115, 95, 95]),
  MT: s('Montana', [142, 215, 224], [145, 220, 230], [125, 190, 195]),
  NE: s('Nebraska', [97, 99, 101], [103, 104, 106], [85, 88, 89]),
  NV: s('Nevada', [161, 177, 181], [160, 175, 180], [175, 200, 200]),
  NM: s('New Mexico', [243, 275, 265], [250, 285, 275], [200, 220, 215]),
  NY: s('New York', [193, 206, 196], [235, 260, 250], [175, 193, 180]),
  ND: s('North Dakota', [86, 89, 90], [91, 96, 96], [68, 69, 68]),
  OH: s('Ohio', [176, 188, 191], [195, 205, 215], [160, 170, 170]),
  OK: s('Oklahoma', [98, 112, 109], [169, 193, 190], [93, 101, 101]),
  OR: s('Oregon', [196, 195, 199], [190, 185, 195], [210, 210, 210]),
  PA: s('Pennsylvania', [201, 227, 231], [245, 280, 270], [190, 210, 200]),
  SD: s('South Dakota', [93, 99, 98], [96, 101, 102], [87, 90, 89]),
  TX: s('Texas', [153, 144, 147], [229, 230, 225], [132, 120, 125]),
  UT: s('Utah', [175, 239, 239], [175, 240, 240], [130, 180, 180]),
  WA: s('Washington', [174, 197, 199], [160, 185, 190], [210, 225, 220]),
  WI: s('Wisconsin', [110, 136, 141], [117, 151, 156], [88, 96, 98]),
  WY: s('Wyoming', [152, 216, 225], [160, 230, 240], [130, 175, 180]),
}

export const US_AVERAGE: Record<HayTypeId, Series> = {
  all: [162, 190, 188],
  alf: [172, 206, 208],
  oth: [137, 152, 143],
}

/** Premium & Supreme alfalfa, tracked for 8 states. */
export const PREMIUM: Record<string, Series> = {
  CA: [275, 265, 260],
  ID: [175, 225, 225],
  MI: [190, 200, 210],
  MN: [170, 200, 215],
  NY: [335, 335, 330],
  PA: [370, 360, 355],
  TX: [250, 240, 240],
  WI: [181, 231, 236],
}

export interface UnreportedState {
  name: string
  /** Nearest states that NASS does report, closest first. */
  nearby: readonly string[]
}

const u = (name: string, nearby: string[]): UnreportedState => ({ name, nearby })

export const UNREPORTED: Record<string, UnreportedState> = {
  AL: u('Alabama', ['KY', 'MO', 'TX']),
  AK: u('Alaska', ['WA', 'OR']),
  AR: u('Arkansas', ['MO', 'OK', 'TX']),
  CT: u('Connecticut', ['NY', 'PA']),
  DE: u('Delaware', ['PA', 'NY']),
  FL: u('Florida', ['KY', 'TX']),
  GA: u('Georgia', ['KY', 'OH']),
  HI: u('Hawaii', ['CA', 'OR']),
  IN: u('Indiana', ['IL', 'OH', 'KY', 'MI']),
  LA: u('Louisiana', ['TX', 'OK']),
  ME: u('Maine', ['NY']),
  MD: u('Maryland', ['PA', 'NY']),
  MA: u('Massachusetts', ['NY']),
  MS: u('Mississippi', ['MO', 'KY', 'TX']),
  NH: u('New Hampshire', ['NY']),
  NJ: u('New Jersey', ['PA', 'NY']),
  NC: u('North Carolina', ['KY', 'PA']),
  RI: u('Rhode Island', ['NY']),
  SC: u('South Carolina', ['KY', 'OH']),
  TN: u('Tennessee', ['KY', 'MO']),
  VT: u('Vermont', ['NY']),
  VA: u('Virginia', ['KY', 'PA']),
  WV: u('West Virginia', ['OH', 'PA', 'KY']),
}

/** Typical bale weights in pounds, used for per-bale estimates. */
export const BALES: readonly { label: string; weight: number }[] = [
  { label: 'Small square (2-string)', weight: 60 },
  { label: 'Small square (3-string)', weight: 110 },
  { label: 'Large round', weight: 1000 },
  { label: 'Large square 3×4', weight: 1000 },
]

export const SOURCE_URL =
  'https://esmis.nal.usda.gov/sites/default/release-files/796128/agpr1026.txt'
