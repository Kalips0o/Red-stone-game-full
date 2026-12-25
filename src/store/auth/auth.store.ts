import { create } from 'zustand'
import { api, type AuthUser, type MatchReward } from '@/api/client'

interface AuthStore {
  user: AuthUser | null
  isReady: boolean
  error: string | null
  bootstrap: () => Promise<void>
  login: (email: string, password: string) => Promise<void>
  register: (email: string, username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  applyReward: (reward: MatchReward) => void
}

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

  logout: async () => {
    await api.logout()
    set({ user: null })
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
        campaignCleared: reward.campaignCleared ?? user.campaignCleared,
      },
    })
  },
}))
