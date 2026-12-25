import type { GameLanguage } from '@/store/settings/settings.store'
import type { PlayerCharacter } from '@/constants/game/characters.constants'

const EN: Record<PlayerCharacter['id'], Pick<PlayerCharacter, 'name' | 'title' | 'role' | 'quote' | 'description' | 'playstyle'>> = {
  astra: {
    name: 'Astra',
    title: 'Keeper of the Stone',
    role: 'Balance',
    quote: 'The stone is in no hurry. It simply outlasts someone else’s haste — and jokes.',
    description: 'A keeper who rarely smiles and always strikes true. She holds the board, saves mana, and wakes the Stone Pulse while the foe is still boasting.',
    playstyle: 'Balance: 25 health and 6 mana.',
  },
  mira: {
    name: 'Mira',
    title: 'Witch of Thorns',
    role: 'Endurance',
    quote: 'Let them strike. The thorns answer later — and with a comment.',
    description: 'A witch who survives a rush with a polite smile. She stretches the fight, saves grudges, and answers with thorns after the foe celebrates too soon.',
    playstyle: 'Endurance: 28 health and 6 mana.',
  },
  kai: {
    name: 'Kai',
    title: 'Ashen Blade',
    role: 'Assault',
    quote: 'While you hoard mana, I am already at your heart. Knocking.',
    description: 'An ashen blade with no brakes. He ramps mana first, rushes the face from the opening turns, and treats a long match as a personal insult.',
    playstyle: 'Assault: 22 health and 7 mana.',
  },
  bran: {
    name: 'Bran',
    title: 'Stone Warden',
    role: 'Defense',
    quote: 'A wall does not charge. It waits until the enemy trips over it.',
    description: 'A stone warden with the patience of a cliff. He starts heavier, holds hits longer than anyone, and repairs himself while the foe wastes anger.',
    playstyle: 'Defense: 30 health and 5 mana.',
  },
}

export function localizeHero(hero: PlayerCharacter, language: GameLanguage): PlayerCharacter {
  if (language !== 'en') {
    return hero
  }
  return { ...hero, ...EN[hero.id] }
}
