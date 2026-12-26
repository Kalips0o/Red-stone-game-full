import type { GameLanguage } from '@/store/settings/settings.store'
import type { PlayerCharacter } from '@/constants/game/characters.constants'

const EN: Record<PlayerCharacter['id'], Pick<PlayerCharacter, 'name' | 'title' | 'role' | 'quote' | 'description' | 'playstyle'>> = {
  astra: {
    name: 'Compile Astrova',
    title: 'Middle',
    role: 'Balance',
    quote: 'I assemble the board first. Then I argue with someone else’s haste.',
    description: 'A middle who rarely smiles and always strikes true. She holds the board, saves mana, and closes the match while the foe is still boasting about their stack.',
    playstyle: 'Balance: 25 health and 6 mana.',
  },
  mira: {
    name: 'Mira Regression',
    title: 'Senior',
    role: 'Endurance',
    quote: 'Let them strike. The regression answers later — and with a comment.',
    description: 'A senior who survives a rush with a polite smile. She stretches the fight, saves the foe’s bugs, and answers after they celebrate too soon.',
    playstyle: 'Endurance: 28 health and 6 mana.',
  },
  kai: {
    name: 'Kai Hotfix',
    title: 'Junior',
    role: 'Assault',
    quote: 'While you write a plan, I am already in production. Knocking.',
    description: 'A junior with no brakes. He ramps mana first, rushes the face from the opening turns, and treats a long code review as a personal insult.',
    playstyle: 'Assault: 22 health and 7 mana.',
  },
  bran: {
    name: 'Bran Uptime',
    title: 'Lead',
    role: 'Defense',
    quote: 'Production does not charge. It waits until the enemy trips over it.',
    description: 'A lead with the patience of a server. He starts heavier, holds hits longer than anyone, and repairs the board while the foe wastes anger.',
    playstyle: 'Defense: 30 health and 5 mana.',
  },
}

export function localizeHero(hero: PlayerCharacter, language: GameLanguage): PlayerCharacter {
  if (language !== 'en') {
    return hero
  }
  return { ...hero, ...EN[hero.id] }
}
