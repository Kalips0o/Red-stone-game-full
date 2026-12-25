import { create } from 'zustand'
import type { BattlePower } from '@/constants/game/powers.constants'
import { waitUnpaused } from '@/utils/pausable-time'

interface OpponentLineStore {
  power: BattlePower | null
  say: (power: BattlePower) => void
  clear: () => void
}

const LINE_MS = 2800
let token = 0

/** What the opponent has just done, shown in the speech bubble by the portrait. */
export const useOpponentLineStore = create<OpponentLineStore>((set) => ({
  power: null,
  say: (power) => {
    token += 1
    const current = token
    set({ power })
    void waitUnpaused(LINE_MS).then(() => {
      if (current === token) set({ power: null })
    })
  },
  clear: () => {
    token += 1
    set({ power: null })
  },
}))
