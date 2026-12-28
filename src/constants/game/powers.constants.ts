import type { HeroId } from './characters.constants'

export const POWER_COST = 2
/** Stable Build heals every turn otherwise, so a match only allows a few casts. */
export const STABLE_BUILD_USES = 3

export type HeroPowerId = HeroId
export type OpponentPowerId =
  | 'training'
  | 'intern'
  | 'devops'
  | 'junior'
  | 'middle'
  | 'pm'
  | 'senior'
  | 'lead'
  | 'architect'
  | 'support'
  | 'boss'

export interface BattlePower {
  id: string
  name: string
  nameEn: string
  hint: string
  hintEn: string
}

export const HERO_POWERS: Record<HeroPowerId, BattlePower> = {
  astra: {
    id: 'astra',
    name: 'Стабильный билд',
    nameEn: 'Stable Build',
    hint: 'Верни 3 здоровья. Мидл лечит тех, кто не суетится. Три раза за бой.',
    hintEn: 'Restore 3 health. A middle heals those who do not rush. Three times per battle.',
  },
  mira: {
    id: 'mira',
    name: 'Ответ регресса',
    nameEn: 'Regression Reply',
    hint: 'Уколи врага на 1 и залечи себе 1. Регресс помнит обиду.',
    hintEn: 'Deal 1 to the foe and heal 1. A regression remembers a slight.',
  },
  kai: {
    id: 'kai',
    name: 'Горячий фикс',
    nameEn: 'Hot Fix',
    hint: 'Нанеси 2 урона герою врага. Пока он думает, ты уже бьёшь.',
    hintEn: 'Deal 2 damage to the enemy hero. Strike while they think.',
  },
  bran: {
    id: 'bran',
    name: 'Починка аптайма',
    nameEn: 'Uptime Repair',
    hint: 'Верни 4 здоровья. Прод чинит себя сам.',
    hintEn: 'Restore 4 health. Production repairs itself.',
  },
}

export const OPPONENT_POWERS: Record<number, BattlePower> = {
  0: {
    id: 'training',
    name: 'Гвоздь в спину',
    nameEn: 'Nail in the Back',
    hint: 'Манекен чинит себя на 2.',
    hintEn: 'The dummy repairs 2 health.',
  },
  1: {
    id: 'intern',
    name: 'Щипок из норы',
    nameEn: 'Burrow Pinch',
    hint: 'Гоблин щиплет героя на 1.',
    hintEn: 'The goblin pinches the hero for 1.',
  },
  2: {
    id: 'devops',
    name: 'Кривой деплой',
    nameEn: 'Crooked Deploy',
    hint: 'Бьёт случайное существо на 1, а если стол пуст — героя.',
    hintEn: 'Hits a random creature for 1, or the hero if the board is empty.',
  },
  3: {
    id: 'junior',
    name: 'Карманная кража',
    nameEn: 'Pocket Theft',
    hint: 'Крадёт 1 ману с твоего следующего хода.',
    hintEn: 'Steals 1 mana from your next turn.',
  },
  4: {
    id: 'middle',
    name: 'Искра в лицо',
    nameEn: 'Spark to the Face',
    hint: 'Бьёт героя на 2.',
    hintEn: 'Deals 2 damage to the hero.',
  },
  5: {
    id: 'pm',
    name: 'Срыв срока',
    nameEn: 'Missed Date',
    hint: 'Бьёт героя на 1 и лечит себя на 1.',
    hintEn: 'Deals 1 to the hero and heals 1.',
  },
  6: {
    id: 'senior',
    name: 'Снисходительный щелчок',
    nameEn: 'Patronizing Flick',
    hint: 'Бьёт героя на 2, будто делает одолжение.',
    hintEn: 'Deals 2 to the hero, as if doing a favor.',
  },
  7: {
    id: 'lead',
    name: 'Дождь лепестков',
    nameEn: 'Petal Rain',
    hint: 'Колет все существа игрока на 1.',
    hintEn: 'Deals 1 to every player creature.',
  },
  8: {
    id: 'architect',
    name: 'Заплатка крепости',
    nameEn: 'Fortress Patch',
    hint: 'Чинит себя на 3.',
    hintEn: 'Repairs 3 health.',
  },
  9: {
    id: 'support',
    name: 'Закрыть тикет',
    nameEn: 'Close the Ticket',
    hint: 'Бьёт героя на 2 и зевает.',
    hintEn: 'Deals 2 to the hero and yawns.',
  },
  10: {
    id: 'boss',
    name: 'Хотфикс рылом',
    nameEn: 'Snout Hotfix',
    hint: 'Бьёт героя на 3 и хрюкает, будто закрыл релиз.',
    hintEn: 'Deals 3 to the hero and snorts as if the release is closed.',
  },
}

export function getHeroPower(heroId?: string | null): BattlePower {
  if (heroId && heroId in HERO_POWERS) {
    return HERO_POWERS[heroId as HeroPowerId]
  }
  return HERO_POWERS.astra
}

export function getHeroPowerMatchLimit(heroId?: string | null) {
  return getHeroPower(heroId).id === 'astra' ? STABLE_BUILD_USES : null
}

export function getOpponentPower(stageId?: number): BattlePower {
  return OPPONENT_POWERS[stageId ?? 0] ?? OPPONENT_POWERS[0]
}
