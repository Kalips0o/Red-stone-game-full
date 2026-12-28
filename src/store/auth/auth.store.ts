import { create } from 'zustand'
import { api, type AuthUser, type MatchReward } from '@/api/client'
import type { RelicId } from '@/constants/game/relics.constants'
import { useOnlineStore } from '@/store/online/online.store'

interface AuthStore {
  user: AuthUser | null
  isReady: boolean
  error: string | null
  bootstrap: () => Promise<void>
  login: (email: string, password: string) => Promise<void>
  register: (email: string, username: string, password: string) => Promise<void>
  ensureGuest: (username: string) => Promise<void>
  logout: () => Promise<void>
  buyRelic: (relicId: RelicId) => Promise<void>
  equipRelics: (relicIds: RelicId[]) => Promise<void>
  applyReward: (reward: MatchReward) => void
}

let guestSeat: Promise<void> | null = null

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  isReady: false,
  error: null,

  bootstrap: async () => {
    try {
      const { user } = await api.me()
      set({ user, isReady: true, error: null })
    } catch {
      set({ user: null, isReady: true })
    }
  },

  login: async (email, password) => {
    set({ error: null })
    const { user } = await api.login({ email, password })
    set({ user })
  },

  register: async (email, username, password) => {
    set({ error: null })
    const { user } = await api.register({ email, username, password })
    set({ user })
  },

  ensureGuest: async (username) => {
    if (get().user) {
      return
    }

    if (!guestSeat) {
      guestSeat = api
        .guest({ username })
        .then(({ user }) => {
          set({ user, error: null })
        })
        .finally(() => {
          guestSeat = null
        })
    }

    await guestSeat
  },

  logout: async () => {
    await api.logout()
    // The socket was opened with the old account's cookie.
    useOnlineStore.getState().disconnect()
    set({ user: null })
  },

  buyRelic: async (relicId) => {
    const { user } = await api.buyRelic(relicId)
    set({ user })
  },

  equipRelics: async (relicIds) => {
    const { user } = await api.equipRelics(relicIds)
    set({ user })
  },

  applyReward: (reward) => {
    const user = get().user
    if (!user || user.id !== reward.id) {
      return
    }

    set({
      user: {
        ...user,
        level: reward.level,
        xp: reward.xp,
        wins: reward.wins,
        losses: reward.losses,
        shards: reward.shards,
        campaignCleared: reward.campaignCleared ?? user.campaignCleared,
      },
    })
  },
}))
