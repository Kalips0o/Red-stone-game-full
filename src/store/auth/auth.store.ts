import { create } from 'zustand'
import { api, type AuthUser, type MatchReward } from '@/api/client'
import { isHeroId } from '@/constants/game/characters.constants'
import type { RelicId } from '@/constants/game/relics.constants'
import { useGuestStore } from '@/store/guest/guest.store'
import { useHeroStore } from '@/store/hero/hero.store'
import { useOnlineStore } from '@/store/online/online.store'

interface AuthStore {
  user: AuthUser | null
  isReady: boolean
  error: string | null
  bootstrap: () => Promise<void>
  login: (email: string, password: string) => Promise<void>
  register: (email: string, username: string, password: string) => Promise<void>
  ensureGuest: (username: string) => Promise<void>
  rememberHero: (heroId: string) => Promise<void>
  rememberName: (username: string) => Promise<void>
  changeEmail: (email: string, password: string) => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>
  claimAccount: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  buyRelic: (relicId: RelicId) => Promise<void>
  equipRelics: (relicIds: RelicId[]) => Promise<void>
  applyReward: (reward: MatchReward) => void
}

function adoptHero(user: AuthUser) {
  if (user.heroId && isHeroId(user.heroId)) {
    useHeroStore.getState().setHeroId(user.heroId)
  }
  return user
}

async function keepLocalHero(user: AuthUser) {
  if (user.heroId && isHeroId(user.heroId)) {
    return adoptHero(user)
  }
  const local = useHeroStore.getState().heroId
  if (!local) {
    return user
  }
  const { user: next } = await api.setHero(local)
  return adoptHero(next)
}

let guestSeat: Promise<void> | null = null

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  isReady: false,
  error: null,

  bootstrap: async () => {
    try {
      const { user } = await api.me()
      set({ user: user ? await keepLocalHero(user) : null, isReady: true, error: null })
    } catch {
      set({ user: null, isReady: true })
    }
  },

  login: async (email, password) => {
    set({ error: null })
    const { user } = await api.login({ email, password })
    set({ user: await keepLocalHero(user) })
  },

  register: async (email, username, password) => {
    set({ error: null })
    const heroId = useHeroStore.getState().heroId
    const { user } = await api.register({ email, username, password, heroId })
    set({ user: adoptHero(user) })
  },

  ensureGuest: async (username) => {
    if (get().user) {
      return
    }

    if (!guestSeat) {
      const heroId = useHeroStore.getState().heroId
      guestSeat = api
        .guest({ username, heroId })
        .then(async ({ user }) => {
          set({ user: await keepLocalHero(user), error: null })
        })
        .finally(() => {
          guestSeat = null
        })
    }

    await guestSeat
  },

  rememberHero: async (heroId) => {
    if (!isHeroId(heroId)) {
      return
    }
    useHeroStore.getState().setHeroId(heroId)
    if (!get().user) {
      return
    }
    const { user } = await api.setHero(heroId)
    set({ user: adoptHero(user) })
  },

  rememberName: async (username) => {
    const name = username.trim()
    if (!get().user) {
      useGuestStore.getState().setGuestName(name)
      return
    }
    const { user } = await api.setName(name)
    useGuestStore.getState().setGuestName(name)
    set({ user: adoptHero(user) })
  },

  changeEmail: async (email, password) => {
    const { user } = await api.setEmail({ email, password })
    set({ user: adoptHero(user) })
  },

  changePassword: async (currentPassword, newPassword) => {
    const { user } = await api.setPassword({ currentPassword, newPassword })
    set({ user: adoptHero(user) })
  },

  claimAccount: async (email, password) => {
    const { user } = await api.claimAccount({ email, password })
    set({ user: adoptHero(user) })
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
