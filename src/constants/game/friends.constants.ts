import type { HeroMood } from './campaign.constants'

export type FriendId = 'mage' | 'rogue' | 'smith' | 'ranger'

export interface FriendCharacter {
  id: FriendId
  nameKey: 'friendMage' | 'friendRogue' | 'friendSmith' | 'friendRanger'
  ready: boolean
  avatarUrl: string
  avatarWinUrl: string
  avatarLoseUrl: string
}

export const FRIEND_CHARACTERS: FriendCharacter[] = [
  {
    id: 'mage',
    nameKey: 'friendMage',
    ready: true,
    avatarUrl: '/assets/friends/friend-mage.png',
    avatarWinUrl: '/assets/friends/friend-mage-win.png',
    avatarLoseUrl: '/assets/friends/friend-mage-lose.png',
  },
  {
    id: 'rogue',
    nameKey: 'friendRogue',
    ready: false,
    avatarUrl: '/assets/friends/friend-rogue.png',
    avatarWinUrl: '/assets/friends/friend-rogue-win.png',
    avatarLoseUrl: '/assets/friends/friend-rogue-lose.png',
  },
  {
    id: 'smith',
    nameKey: 'friendSmith',
    ready: true,
    avatarUrl: '/assets/friends/friend-smith.png',
    avatarWinUrl: '/assets/friends/friend-smith-win.png',
    avatarLoseUrl: '/assets/friends/friend-smith-lose.png',
  },
  {
    id: 'ranger',
    nameKey: 'friendRanger',
    ready: false,
    avatarUrl: '/assets/friends/friend-ranger.png',
    avatarWinUrl: '/assets/friends/friend-ranger-win.png',
    avatarLoseUrl: '/assets/friends/friend-ranger-lose.png',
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
