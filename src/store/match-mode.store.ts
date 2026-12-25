import { create } from 'zustand'

interface MatchModeStore {
  mode: 'pve' | 'online'
  setMode: (mode: 'pve' | 'online') => void
}

export const useMatchModeStore = create<MatchModeStore>((set) => ({
  mode: 'pve',
  setMode: (mode) => set({ mode }),
}))
