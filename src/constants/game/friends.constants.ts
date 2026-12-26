import type { HeroMood } from './campaign.constants'

export type FriendId = 'mage' | 'rogue' | 'smith' | 'margo'
export type FriendGender = 'female' | 'male'

export interface FriendCharacter {
  id: FriendId
  nameKey: 'friendMage' | 'friendRogue' | 'friendSmith' | 'friendMargo'
  gender: FriendGender
  ready: boolean
  avatarUrl: string
  avatarWinUrl: string
  avatarLoseUrl: string
}

export const FRIEND_CHARACTERS: FriendCharacter[] = [
  {
    id: 'mage',
    nameKey: 'friendMage',
    gender: 'female',
    ready: true,
    avatarUrl: '/assets/friends/friend-mage.png',
    avatarWinUrl: '/assets/friends/friend-mage-win.png',
    avatarLoseUrl: '/assets/friends/friend-mage-lose.png',
  },
  {
    id: 'rogue',
    nameKey: 'friendRogue',
    gender: 'male',
    ready: false,
    avatarUrl: '/assets/friends/friend-rogue.png',
    avatarWinUrl: '/assets/friends/friend-rogue-win.png',
    avatarLoseUrl: '/assets/friends/friend-rogue-lose.png',
  },
  {
    id: 'smith',
    nameKey: 'friendSmith',
    gender: 'male',
    ready: true,
    avatarUrl: '/assets/friends/friend-smith.png',
    avatarWinUrl: '/assets/friends/friend-smith-win.png',
    avatarLoseUrl: '/assets/friends/friend-smith-lose.png',
  },
  {
    id: 'margo',
    nameKey: 'friendMargo',
    gender: 'female',
    ready: false,
    avatarUrl: '/assets/friends/friend-margo.png?v=2',
    avatarWinUrl: '/assets/friends/friend-margo-win.png?v=2',
    avatarLoseUrl: '/assets/friends/friend-margo-lose.png?v=2',
  },
]

export function isFriendId(value?: string | null): value is FriendId {
  return FRIEND_CHARACTERS.some((friend) => friend.id === value)
}

export function getFriend(friendId?: string | null): FriendCharacter {
  return FRIEND_CHARACTERS.find((friend) => friend.id === friendId) ?? FRIEND_CHARACTERS[0]
}

export function getFriendAvatar(friendId?: string | null, mood: HeroMood = 'idle') {
  const friend = getFriend(friendId)
  if (mood === 'lose') {
    return friend.avatarLoseUrl
  }
  if (mood === 'win') {
    return friend.avatarWinUrl
  }
  return friend.avatarUrl
}

export function getFriendAvatarForOpponent(seed?: string | null, mood: HeroMood = 'idle') {
  const source = seed || 'mage'
  const index = [...source].reduce((sum, char) => sum + char.charCodeAt(0), 0) % FRIEND_CHARACTERS.length
  return getFriendAvatar(FRIEND_CHARACTERS[index].id, mood)
}
