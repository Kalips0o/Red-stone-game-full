import type { IGameStore } from '../game.types'

export const returnCardAction = (state: IGameStore, cardId: string): IGameStore => {
  const side = state.currentTurn
  const hero = state[side]
  const card = hero.deck.find((item) => item.id === cardId)

  if (!card?.isOnBoard || !card.isPlayedThisTurn) {
    return state
  }

  return {
    ...state,
    [side]: {
      ...hero,
      mana: hero.mana + card.mana,
      deck: hero.deck.map((item) => (item.id === cardId
        ? { ...item, isOnBoard: false, isOnHand: true, isPlayedThisTurn: false, isCanAttack: false, hasWard: false }
        : item)),
    },
  }
}
