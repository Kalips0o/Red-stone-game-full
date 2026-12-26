import type { HeroMood } from './campaign.constants'
import type { HeroId } from './characters.constants'

export type FriendId = 'mage' | 'rogue' | 'smith' | 'margo'
export type FriendGender = 'female' | 'male'

export interface FriendCharacter {
  id: FriendId
  nameKey: 'friendMage' | 'friendRogue' | 'friendSmith' | 'friendMargo'
  gender: FriendGender
  ready: boolean
  heroId: HeroId
  title: string
  role: string
  quote: string
  description: string
  playstyle: string
  health: number
  maxMana: number
  healthBonus: number
  manaBonus: number
  accent: string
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
    heroId: 'astra',
    title: 'Мидл',
    role: 'Баланс',
    quote: 'Сначала соберу интерфейс. Потом уже спорю с чужой спешкой.',
    description:
      'Фронтенд, которая держит стол ровно. Копит ману, закрывает дыры и не даёт партии разъехаться, пока соперник торопится.',
    playstyle: 'Баланс: 25 здоровья и 6 маны.',
    health: 25,
    maxMana: 6,
    healthBonus: 0,
    manaBonus: 0,
    accent: '#f0c14b',
    avatarUrl: '/assets/friends/friend-mage.png',
    avatarWinUrl: '/assets/friends/friend-mage-win.png',
    avatarLoseUrl: '/assets/friends/friend-mage-lose.png',
  },
  {
    id: 'rogue',
    nameKey: 'friendRogue',
    gender: 'male',
    ready: false,
    heroId: 'kai',
    title: 'Джуниор',
    role: 'Натиск',
    quote: 'Пока ты читаешь лог, я уже в проде. И стучу.',
    description:
      'Тень логов без тормозов. Разгоняет ману раньше всех, лезет в лицо с первых ходов и считает долгий разбор личным оскорблением.',
    playstyle: 'Натиск: 22 здоровья и 7 маны.',
    health: 22,
    maxMana: 7,
    healthBonus: -3,
    manaBonus: 1,
    accent: '#fb923c',
    avatarUrl: '/assets/friends/friend-rogue.png',
    avatarWinUrl: '/assets/friends/friend-rogue-win.png',
    avatarLoseUrl: '/assets/friends/friend-rogue-lose.png',
  },
  {
    id: 'smith',
    nameKey: 'friendSmith',
    gender: 'male',
    ready: true,
    heroId: 'bran',
    title: 'Лид',
    role: 'Оборона',
    quote: 'Билд не бежит в атаку. Он ждёт, пока враг сам об него споткнётся.',
    description:
      'Кузнец сборки с терпением сервера. Стартует тяжелее, держит удар дольше всех и чинит стол, пока соперник тратит злость впустую.',
    playstyle: 'Оборона: 30 здоровья и 5 маны.',
    health: 30,
    maxMana: 5,
    healthBonus: 5,
    manaBonus: -1,
    accent: '#93c5fd',
    avatarUrl: '/assets/friends/friend-smith.png',
    avatarWinUrl: '/assets/friends/friend-smith-win.png',
    avatarLoseUrl: '/assets/friends/friend-smith-lose.png',
  },
  {
    id: 'margo',
    nameKey: 'friendMargo',
    gender: 'female',
    ready: false,
    heroId: 'mira',
    title: 'Сеньор',
    role: 'Живучесть',
    quote: 'Пусть спорят. Алый мерж ответит позже — и с улыбкой.',
    description:
      'Эльфийка Красного Камня и хранительница мержа. Она переживает чужой натиск спокойно, копит рубиновые замечания и отвечает, когда соперник уже празднует слишком рано.',
    playstyle: 'Живучесть: 28 здоровья и 6 маны.',
    health: 28,
    maxMana: 6,
    healthBonus: 3,
    manaBonus: 0,
    accent: '#fb7185',
    avatarUrl: '/assets/friends/friend-margo.png?v=10',
    avatarWinUrl: '/assets/friends/friend-margo-win.png?v=10',
    avatarLoseUrl: '/assets/friends/friend-margo-lose.png?v=10',
  },
]

export const DEFAULT_FRIEND_ID: FriendId = 'mage'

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
