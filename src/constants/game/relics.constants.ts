import { Bird, Bomb, Coffee, DatabaseBackup, Diamond, Glasses, Rocket, Undo2, type LucideIcon } from 'lucide-react'
import type { GameLanguage } from '@/store/settings/settings.store'

export type RelicId =
  | 'coffee'
  | 'rollback'
  | 'review'
  | 'duck'
  | 'earlybuild'
  | 'forcepush'
  | 'backup'
  | 'redshard'

interface RelicText {
  name: string
  effect: string
  lore: string
}

export interface Relic {
  id: RelicId
  /** Active relics are pressed once per battle, passive ones work by themselves. */
  kind: 'active' | 'passive'
  /** Price and level are checked on the server, see `server/src/shop/relics.ts`. */
  price: number
  level: number
  color: string
  Icon: LucideIcon
  ru: RelicText
  en: RelicText
}

export const RELICS: Relic[] = [
  {
    id: 'coffee',
    kind: 'active',
    price: 80,
    level: 1,
    color: '#f0a35e',
    Icon: Coffee,
    ru: { name: 'Кофе техлида', effect: '+2 маны на этот ход.', lore: 'Остыл ещё в прошлом спринте. Работает до сих пор.' },
    en: { name: 'Tech Lead’s Coffee', effect: '+2 mana this turn.', lore: 'Went cold last sprint. Still works.' },
  },
  {
    id: 'rollback',
    kind: 'active',
    price: 100,
    level: 1,
    color: '#7ee0a1',
    Icon: Undo2,
    ru: { name: 'Откат релиза', effect: 'Вернуть герою 7 здоровья.', lore: 'Сделаем вид, что последних двух ходов не было.' },
    en: { name: 'Release Rollback', effect: 'Restore 7 health to your hero.', lore: 'Let us pretend the last two turns never happened.' },
  },
  {
    id: 'review',
    kind: 'active',
    price: 120,
    level: 2,
    color: '#8fd3ff',
    Icon: Glasses,
    ru: { name: 'Строгое ревью', effect: 'Сильнейшее существо врага пропускает следующую атаку.', lore: '«Поправь отступы, потом поговорим».' },
    en: { name: 'Strict Review', effect: 'The strongest enemy creature skips its next attack.', lore: '“Fix the indentation, then we talk.”' },
  },
  {
    id: 'duck',
    kind: 'active',
    price: 140,
    level: 2,
    color: '#ffd75e',
    Icon: Bird,
    ru: { name: 'Резиновая уточка', effect: 'Барьер на твоё сильнейшее существо.', lore: 'Молча выслушает и примет удар на себя.' },
    en: { name: 'Rubber Duck', effect: 'A ward on your strongest creature.', lore: 'Listens in silence and takes the hit.' },
  },
  {
    id: 'earlybuild',
    kind: 'passive',
    price: 180,
    level: 3,
    color: '#b7a4ff',
    Icon: Rocket,
    ru: { name: 'Ранний билд', effect: '+1 мана на первых двух ходах.', lore: 'Собрался до того, как все проснулись.' },
    en: { name: 'Early Build', effect: '+1 mana on your first two turns.', lore: 'Compiled before anyone woke up.' },
  },
  {
    id: 'forcepush',
    kind: 'active',
    price: 220,
    level: 4,
    color: '#ff8a4c',
    Icon: Bomb,
    ru: { name: 'Force Push', effect: '2 урона всем существам врага.', lore: 'Чужая история была не такой уж важной.' },
    en: { name: 'Force Push', effect: '2 damage to every enemy creature.', lore: 'Their history was not that important.' },
  },
  {
    id: 'backup',
    kind: 'passive',
    price: 300,
    level: 5,
    color: '#7be3dc',
    Icon: DatabaseBackup,
    ru: { name: 'Бэкап', effect: 'Один раз за бой смертельный удар оставит 1 здоровье.', lore: 'Тот самый, который кто-то всё-таки проверил.' },
    en: { name: 'Backup', effect: 'Once per battle a lethal hit leaves you at 1 health.', lore: 'The one somebody did test.' },
  },
  {
    id: 'redshard',
    kind: 'passive',
    price: 360,
    level: 6,
    color: '#ff5a5f',
    Icon: Diamond,
    ru: { name: 'Осколок Красного Камня', effect: 'Когда босс впадает в ярость, твои существа получают +2 к атаке.', lore: 'Тёплый. И, кажется, злится вместе с ним.' },
    en: { name: 'Shard of the Red Stone', effect: 'When the boss rages, your creatures gain +2 attack.', lore: 'Warm. And seems to be angry along with him.' },
  },
]

/** Player level that opens the first, second and third slot. */
export const RELIC_SLOT_LEVELS = [1, 3, 6]

export function relicSlots(level: number) {
  return RELIC_SLOT_LEVELS.filter((required) => level >= required).length
}

export function getRelic(id: string) {
  return RELICS.find((relic) => relic.id === id)
}

/** The server may already know relics this build does not. */
export function toRelics(ids: string[] = []) {
  return ids.map(getRelic).filter((relic): relic is Relic => Boolean(relic))
}

export function relicText(relic: Relic, language: GameLanguage) {
  return relic[language]
}
