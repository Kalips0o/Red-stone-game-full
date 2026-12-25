import { create } from 'zustand'

const STORAGE_KEY = 'redstone_guest_name'

function readGuestName() {
  try {
    const value = localStorage.getItem(STORAGE_KEY)?.trim()
    return value || null
  } catch {
    return null
  }
}

interface GuestStore {
  guestName: string | null
  setGuestName: (name: string) => void
  clearGuestName: () => void
}

export const useGuestStore = create<GuestStore>((set) => ({
  guestName: typeof window === 'undefined' ? null : readGuestName(),
  setGuestName: (name) => {
    const guestName = name.trim()
    try {
      localStorage.setItem(STORAGE_KEY, guestName)
    } catch {
      // Ignore private-mode storage failures and keep the name in memory.
    }
    set({ guestName })
  },
  clearGuestName: () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore private-mode storage failures.
    }
    set({ guestName: null })
  },
}))
