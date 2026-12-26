import { create } from 'zustand'
import {
  DEFAULT_FRIEND_ID,
  getFriend,
  isFriendId,
  type FriendCharacter,
  type FriendId,
} from '@/constants/game/friends.constants'

const STORAGE_KEY = 'redstone_friend'

function readFriendId(): FriendId | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return isFriendId(value) ? value : null
  } catch {
    return null
  }
}

interface FriendStore {
  friendId: FriendId | null
  setFriendId: (friendId: FriendId) => void
  clearFriendId: () => void
}

export const useFriendStore = create<FriendStore>((set) => ({
  friendId: typeof window === 'undefined' ? null : readFriendId(),
  setFriendId: (friendId) => {
    try {
      localStorage.setItem(STORAGE_KEY, friendId)
    } catch {
      // Ignore private-mode storage failures and keep the fighter in memory.
    }
    set({ friendId })
  },
  clearFriendId: () => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore private-mode storage failures.
    }
    set({ friendId: null })
  },
}))

export function getSelectedFriend(): FriendCharacter {
  return getFriend(useFriendStore.getState().friendId ?? DEFAULT_FRIEND_ID)
}
