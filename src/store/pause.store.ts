import { create } from 'zustand'

interface PauseStore {
  isPaused: boolean
  pause: () => void
  resume: () => void
}

export const usePauseStore = create<PauseStore>((set) => ({
  isPaused: false,
  pause: () => set({ isPaused: true }),
  resume: () => set({ isPaused: false }),
}))

export function isBattlePaused() {
  return usePauseStore.getState().isPaused
}
