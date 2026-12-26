import type { FriendCharacter } from '@/constants/game/friends.constants'
import type { GameLanguage } from '@/store/settings/settings.store'

const EN: Record<
  FriendCharacter['id'],
  Pick<FriendCharacter, 'title' | 'role' | 'quote' | 'description' | 'playstyle'>
> = {
  mage: {
    title: 'Middle',
    role: 'Balance',
    quote: 'I assemble the interface first. Then I argue with someone else’s haste.',
    description:
      'A frontend who keeps the board even. She saves mana, closes gaps, and stops the match from falling apart while the foe rushes.',
    playstyle: 'Balance: 25 health and 6 mana.',
  },
  margo: {
    title: 'Senior',
    role: 'Endurance',
    quote: 'Let them argue. The crimson merge answers later — and with a smile.',
    description:
      'An elf of the Red Stone and keeper of the merge. She survives a rush with a calm face, saves ruby notes, and answers after they celebrate too soon.',
    playstyle: 'Endurance: 28 health and 6 mana.',
  },
  rogue: {
    title: 'Junior',
    role: 'Assault',
    quote: 'While you read the log, I am already in production. Knocking.',
    description:
      'A log shade with no brakes. He ramps mana first, rushes the face from the opening turns, and treats a long review as a personal insult.',
    playstyle: 'Assault: 22 health and 7 mana.',
  },
  smith: {
    title: 'Lead',
    role: 'Defense',
    quote: 'The build does not charge. It waits until the enemy trips over it.',
    description:
      'A build smith with the patience of a server. He starts heavier, holds hits longer than anyone, and repairs the board while the foe wastes anger.',
    playstyle: 'Defense: 30 health and 5 mana.',
  },
}

export function localizeFriend(friend: FriendCharacter, language: GameLanguage): FriendCharacter {
  if (language !== 'en') {
    return friend
  }
  return { ...friend, ...EN[friend.id] }
}
