export type HeroId = 'astra' | 'mira' | 'kai' | 'bran'
export type FriendId = 'mage' | 'rogue' | 'smith' | 'margo'
export type PlayableId = HeroId | FriendId

export interface HeroStats {
  id: PlayableId
  health: number
  maxMana: number
}

export const HEROES: Record<PlayableId, HeroStats> = {
  astra: { id: 'astra', health: 25, maxMana: 6 },
  mira: { id: 'mira', health: 28, maxMana: 6 },
  kai: { id: 'kai', health: 22, maxMana: 7 },
  bran: { id: 'bran', health: 30, maxMana: 5 },
  mage: { id: 'mage', health: 25, maxMana: 6 },
  margo: { id: 'margo', health: 28, maxMana: 6 },
  rogue: { id: 'rogue', health: 22, maxMana: 7 },
  smith: { id: 'smith', health: 30, maxMana: 5 },
}

export function getHeroStats(heroId?: string | null): HeroStats {
  if (heroId && heroId in HEROES) {
    return HEROES[heroId as PlayableId]
  }
  return HEROES.astra
}
