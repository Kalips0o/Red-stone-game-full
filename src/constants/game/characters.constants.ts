import type { HeroMood } from './campaign.constants'
import { getFriendAvatar, isFriendId } from './friends.constants'

export type HeroId = 'astra' | 'mira' | 'kai' | 'bran'
export type HeroGender = 'female' | 'male'

export interface PlayerCharacter {
  id: HeroId
  name: string
  title: string
  gender: HeroGender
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
  avatarLoseUrl: string
  avatarWinUrl: string
}

export const PLAYER_CHARACTERS: PlayerCharacter[] = [
  {
    id: 'astra',
    name: 'Астра',
    title: 'Хранительница Камня',
    gender: 'female',
    role: 'Баланс',
    quote: 'Камень не спешит. Он просто переживает чужую спешку — и чужие шутки.',
    description:
      'Хранительница, которая улыбается редко и бьёт точно. Держит стол, копит ману и в нужный миг включает Пульс Камня, пока враг хвастается.',
    playstyle: 'Баланс: 25 здоровья и 6 маны.',
    health: 25,
    maxMana: 6,
    healthBonus: 0,
    manaBonus: 0,
    accent: '#f0c14b',
    avatarUrl: '/assets/heroes/hero-astra.png',
    avatarLoseUrl: '/assets/heroes/hero-astra-lose.png',
    avatarWinUrl: '/assets/heroes/hero-astra-win.png',
  },
  {
    id: 'mira',
    name: 'Мира',
    title: 'Ведьма Шипов',
    gender: 'female',
    role: 'Живучесть',
    quote: 'Пусть бьют. Шипы отвечают позже — и с комментарием.',
    description:
      'Ведьма, которая переживает чужой натиск с вежливой улыбкой. Тянет бой, копит обиды и отвечает шипами, когда враг уже празднует слишком рано.',
    playstyle: 'Живучесть: 28 здоровья и 6 маны.',
    health: 28,
    maxMana: 6,
    healthBonus: 3,
    manaBonus: 0,
    accent: '#86efac',
    avatarUrl: '/assets/heroes/hero-mira.png',
    avatarLoseUrl: '/assets/heroes/hero-mira-lose.png',
    avatarWinUrl: '/assets/heroes/hero-mira-win.png',
  },
  {
    id: 'kai',
    name: 'Кай',
    title: 'Пепельный Клинок',
    gender: 'male',
    role: 'Натиск',
    quote: 'Пока ты копишь ману, я уже стою у твоего сердца. И стучу.',
    description:
      'Пепельный клинок без тормозов. Разгоняет ману раньше всех, лезет в лицо с первых ходов и считает долгую партию личным оскорблением.',
    playstyle: 'Натиск: 22 здоровья и 7 маны.',
    health: 22,
    maxMana: 7,
    healthBonus: -3,
    manaBonus: 1,
    accent: '#fb923c',
    avatarUrl: '/assets/heroes/hero-kai.png',
    avatarLoseUrl: '/assets/heroes/hero-kai-lose.png',
    avatarWinUrl: '/assets/heroes/hero-kai-win.png',
  },
  {
    id: 'bran',
    name: 'Бран',
    title: 'Каменный Страж',
    gender: 'male',
    role: 'Оборона',
    quote: 'Стена не бежит в атаку. Она ждёт, пока враг сам об неё споткнётся.',
    description:
      'Каменный страж с терпением скалы. Стартует тяжелее, держит удар дольше всех и чинит себя кладкой, пока соперник тратит злость впустую.',
    playstyle: 'Оборона: 30 здоровья и 5 маны.',
    health: 30,
    maxMana: 5,
    healthBonus: 5,
    manaBonus: -1,
    accent: '#93c5fd',
    avatarUrl: '/assets/heroes/hero-bran.png',
    avatarLoseUrl: '/assets/heroes/hero-bran-lose.png',
    avatarWinUrl: '/assets/heroes/hero-bran-win.png',
  },
]

export const DEFAULT_HERO_ID: HeroId = 'astra'

export function isHeroId(value: string | null | undefined): value is HeroId {
  return PLAYER_CHARACTERS.some((hero) => hero.id === value)
}

export function getCharacter(heroId?: string | null): PlayerCharacter {
  return PLAYER_CHARACTERS.find((hero) => hero.id === heroId) ?? PLAYER_CHARACTERS[0]
}

export function getHeroAvatar(heroId: string | null | undefined, mood: HeroMood = 'idle') {
  if (isFriendId(heroId)) {
    return getFriendAvatar(heroId, mood)
  }
  const hero = getCharacter(heroId)
  if (mood === 'lose') {
    return hero.avatarLoseUrl
  }
  if (mood === 'win') {
    return hero.avatarWinUrl
  }
  return hero.avatarUrl
}
