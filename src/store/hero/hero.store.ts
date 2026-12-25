import { create } from 'zustand'
import {
  DEFAULT_HERO_ID,
  getCharacter,
  isHeroId,
  type HeroId,
  type PlayerCharacter,
} from '@/constants/game/characters.constants'

const STORAGE_KEY = 'redstone_hero'

function readHeroId(): HeroId | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return isHeroId(value) ? value : null
  } catch {
    return null
  }
}

interface HeroStore {
  heroId: HeroId | null
  setHeroId: (heroId: HeroId) => void
  clearHeroId: () => void
}

export const useHeroStore = create<HeroStore>((set) => ({
  heroId: typeof window === 'undefined' ? null : readHeroId(),
  setHeroId: (heroId) => {
    try {
      localStorage.setItem(STORAGE_KEY, heroId)
    } catch {
      // Ignore private-mode storage failures and keep the hero in memory.
    }
    set({ heroId })
  },
  clearHeroId: () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore private-mode storage failures.
    }
    set({ heroId: null })
  },
}))

export function getSelectedHero(): PlayerCharacter {
  return getCharacter(useHeroStore.getState().heroId ?? DEFAULT_HERO_ID)
}
