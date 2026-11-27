import { HAY_TYPES, type HayTypeId } from './hayPrices'

/** Grass hays horse owners commonly buy. USDA's monthly survey does not price these separately. */
export type GrassId = 'bermuda' | 'mixed' | 'orchard' | 'timothy' | 'teff'

export type ForageId = HayTypeId | GrassId

export interface Forage {
  id: ForageId
  label: string
  /** True for the three types USDA NASS prices every month. */
  usda: boolean
  description: string
}

const USDA_DESCRIPTIONS: Record<HayTypeId, string> = {
  all: 'USDA average across every kind of hay sold in your state.',
  alf: 'High in protein, energy and calcium. Often fed to growing, working or senior horses, usually mixed with grass hay.',
  oth: 'USDA average for non-alfalfa hay, which is mostly grass. A good reference for the grass hays below.',
}

export const GRASSES: readonly Forage[] = [
  {
    id: 'bermuda',
    label: 'Bermuda grass',
    usda: false,
    description:
      'Warm-season grass grown mostly in the South. Fine-stemmed and widely available there; change over to it gradually and keep fresh water out.',
  },
  {
    id: 'mixed',
    label: 'Mixed grass',
    usda: false,
    description:
      'A blend of grasses, sometimes with a little alfalfa or clover. Quality and makeup vary a lot from field to field, so look at a few bales.',
  },
  {
    id: 'orchard',
    label: 'Orchard grass',
    usda: false,
    description:
      'Cool-season grass that is soft, leafy and very palatable. A popular choice for picky eaters.',
  },
  {
    id: 'timothy',
    label: 'Timothy grass',
    usda: false,
    description:
      'Cool-season grass and a long-time favorite for horses. Moderate in protein; good, early-cut timothy often costs more.',
  },
  {
    id: 'teff',
    label: 'Teff',
    usda: false,
    description:
      'Warm-season grass with fine, soft stems. Often tests lower in sugar, but have it tested before relying on it for a metabolic horse.',
  },
]

export const FORAGES: readonly Forage[] = [
  ...HAY_TYPES.map((t) => ({ id: t.id, label: t.label, usda: true, description: USDA_DESCRIPTIONS[t.id] })),
  ...GRASSES,
]

export const forageById = (id: ForageId): Forage => FORAGES.find((f) => f.id === id) ?? FORAGES[0]
