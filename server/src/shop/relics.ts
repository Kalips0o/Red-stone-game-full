/** Prices and levels are checked here; names and effects live in the client. */
export const RELICS = {
  coffee: { price: 80, level: 1 },
  rollback: { price: 100, level: 1 },
  review: { price: 120, level: 2 },
  duck: { price: 140, level: 2 },
  earlybuild: { price: 180, level: 3 },
  forcepush: { price: 220, level: 4 },
  backup: { price: 300, level: 5 },
  redshard: { price: 360, level: 6 },
} as const

export type RelicId = keyof typeof RELICS

export const RELIC_IDS = Object.keys(RELICS) as RelicId[]

/** Player level that opens the first, second and third slot. */
export const RELIC_SLOT_LEVELS = [1, 3, 6]

export function relicSlots(level: number) {
  return RELIC_SLOT_LEVELS.filter((required) => level >= required).length
}
