export type HeroId = 'astra' | 'mira' | 'kai' | 'bran'

export interface HeroStats {
  id: HeroId
  health: number
  maxMana: number
}

export const HEROES: Record<HeroId, HeroStats> = {
  astra: { id: 'astra', health: 25, maxMana: 6 },
  mira: { id: 'mira', health: 28, maxMana: 6 },
  kai: { id: 'kai', health: 22, maxMana: 7 },
  bran: { id: 'bran', health: 30, maxMana: 5 },
}

export function getHeroStats(heroId?: string | null): HeroStats {
  if (heroId && heroId in HEROES) {
    return HEROES[heroId as HeroId]
  }
  return HEROES.astra
}
