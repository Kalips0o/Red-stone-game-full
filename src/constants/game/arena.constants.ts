import { Archive, Castle, CircuitBoard, Crown, Droplets, Flower2, Hammer, Hourglass, Paintbrush, Snowflake, Swords, Zap } from 'lucide-react'
import type { BoardAtmosphereTheme } from '@/components/board/BoardAtmosphere'
import type { GameLanguage } from '@/store/settings/settings.store'

const ARENAS = {
  swamp: { icon: Hammer, accent: '#e1be80', ru: ['Болото Петровича', 'Первый урок: гвозди не входят в манакривую.'], en: ['Petrovich’s Bog', 'First lesson: nails don’t count toward the mana curve.'] },
  cave: { icon: Droplets, accent: '#aadb87', ru: ['Пещера Багов', 'Я ничего не сломала. Оно уже мигало.'], en: ['Bugburrow Cave', 'I didn’t break it. It was blinking when I got here.'] },
  pipeline: { icon: CircuitBoard, accent: '#f5aa75', ru: ['Подземный Пайплайн', 'Прод горит? Зато здесь тепло.'], en: ['The Underpipe', 'Production’s on fire? At least it’s warm in here.'] },
  grove: { icon: Paintbrush, accent: '#6ed8ef', ru: ['Роща Кривых Кистей', 'Твой темп? Я закрасил.'], en: ['Crookedbrush Grove', 'Your tempo? I painted over it.'] },
  storm: { icon: Zap, accent: '#ffe08a', ru: ['Грозовой Разлом', 'Это не короткое замыкание. Это спецэффект.'], en: ['Thunder Rift', 'That’s not a short circuit. It’s a special effect.'] },
  deadline: { icon: Hourglass, accent: '#e9c38b', ru: ['Кабинет Дедлайнов', 'Сроки гибкие. Только не для тебя.'], en: ['The Deadline Office', 'Deadlines are flexible. Just not for you.'] },
  palace: { icon: Snowflake, accent: '#b8dbff', ru: ['Ледяной Двор', 'Я не смотрю свысока. Это трон высокий.'], en: ['The Frost Court', 'I’m not looking down on you. The throne is tall.'] },
  roses: { icon: Flower2, accent: '#f5a1b5', ru: ['Сад Алых Роз', 'Прошу к столу. Ману я уже разлил.'], en: ['Scarlet Rose Garden', 'Take a seat. I’ve already poured the mana.'] },
  lava: { icon: Castle, accent: '#ff9b73', ru: ['Бастион Камнезуба', 'Фундамент держится на твоих ошибках.'], en: ['Stonefang Bastion', 'The foundations are laid with your mistakes.'] },
  tickets: { icon: Archive, accent: '#83e1cc', ru: ['Архив Заявок', 'Ваша заявка принята. Ваше поражение — тоже.'], en: ['The Ticket Archive', 'Your ticket is accepted. So is your defeat.'] },
  trough: { icon: Crown, accent: '#f0b45a', ru: ['Кабинет Хряка', 'Твой код — мой корм.'], en: ['The Hog Office', 'Your code is my feed.'] },
  online: { icon: Swords, accent: '#e4be8c', ru: ['Арена Красного Камня', 'За этим столом играют люди.'], en: ['Red Stone Arena', 'There’s a real player across this table.'] },
}

export function getArena(theme: BoardAtmosphereTheme, language: GameLanguage) {
  const { icon: Icon, accent, [language]: [name, quote] } = ARENAS[theme]
  return { Icon, accent, name, quote }
}
