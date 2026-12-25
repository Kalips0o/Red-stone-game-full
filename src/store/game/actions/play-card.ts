import { MAX_BOARD_CARDS } from '@/constants/game/core.constants'
import type { IGameStore } from '../game.types'
import { boardOf } from './combat'
import { useSoundStore } from './hero-attack'

export const playCardAction = (state: IGameStore, cardId: string): IGameStore => {
  const side = state.currentTurn
  const hero = state[side]
  const card = hero.deck.find((item) => item.id === cardId)

  if (!card?.isOnHand || hero.mana < card.mana || boardOf(hero.deck).length >= MAX_BOARD_CARDS) {
    return state
  }

  useSoundStore.getState().playCardOnTable()

  return {
    ...state,
    [side]: {
      ...hero,
      mana: hero.mana - card.mana,
      deck: [
        ...hero.deck.filter((item) => item.id !== cardId),
        {
          ...card,
          isOnBoard: true,
          isOnHand: false,
          isPlayedThisTurn: true,
          isCanAttack: card.ability === 'charge',
          hasWard: card.ability === 'ward',
        },
      ],
    },
  }
}
