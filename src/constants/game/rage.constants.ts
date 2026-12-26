import type { GameLanguage } from '@/store/settings/settings.store'

type RageText = [name: string, effect: string]

/** One roar per campaign duel, when the boss first drops to half health. */
const RAGES: Record<number, Record<GameLanguage, RageText>> = {
  1: {
    ru: ['Конфетная истерика', 'Зовёт на стол двух своих самых дешёвых существ. Бесплатно.'],
    en: ['Candy Tantrum', 'Calls two of her cheapest creatures to the table. For free.'],
  },
  2: {
    ru: ['Деплой в пятницу', 'Все существа на столе получают 2 урона. Его собственные тоже.'],
    en: ['Friday Deploy', 'Every creature on the table takes 2 damage. His own included.'],
  },
  3: {
    ru: ['Было твоё, стало моё', 'Перекрашивает твоё самое слабое существо и забирает его себе.'],
    en: ['Yours? Mine Now', 'Repaints your weakest creature and takes it for himself.'],
  },
  4: {
    ru: ['Гром без предупреждения', 'Три молнии по 2 урона бьют в случайные цели на твоей стороне.'],
    en: ['Thunder Without Warning', 'Three bolts strike random targets on your side for 2 damage each.'],
  },
  5: {
    ru: ['Срок был вчера', 'На следующий ход у тебя на 2 маны меньше.'],
    en: ['It Was Due Yesterday', 'You have 2 less mana on your next turn.'],
  },
  6: {
    ru: ['Ледяное снисхождение', 'Два твоих сильнейших существа замерзают и пропускают атаку.'],
    en: ['Icy Condescension', 'Your two strongest creatures freeze and miss their next attack.'],
  },
  7: {
    ru: ['Кровавый тост', 'Выпивает 4 здоровья у твоего героя и лечится на столько же.'],
    en: ['Blood Toast', 'Drinks 4 health from your hero and heals for the same amount.'],
  },
  8: {
    ru: ['Последний рубеж', 'Его существа получают +2 здоровья и барьер. Нет существ — чинит себя на 6.'],
    en: ['The Last Rampart', 'His creatures gain +2 health and a ward. With none, he repairs 6 health.'],
  },
  9: {
    ru: ['Тикет переадресован', 'Возвращает твоё сильнейшее существо в руку. Нет существ — лечится на 5.'],
    en: ['Ticket Reassigned', 'Sends your strongest creature back to your hand. With none, he heals 5.'],
  },
  10: {
    ru: ['Релиз в пятницу', 'Сжирает твоё самое слабое существо и лечится на 4. Нет существ — бьёт героя на 3.'],
    en: ['Friday Release', 'Devours your weakest creature and heals 4. With none, he hits the hero for 3.'],
  },
}

export function getBossRage(stageId: number, language: GameLanguage) {
  const text = RAGES[stageId]?.[language]
  return text ? { name: text[0], effect: text[1] } : null
}
