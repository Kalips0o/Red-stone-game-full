import type { IGameStore } from '../game.types'
import { ensureOpeningPlay } from './combat'

export function canRedrawOpeningHand(state: IGameStore, alreadyRedrawn: boolean) {
  const { player } = state
  if (alreadyRedrawn || !state.isGameStarted || state.isGameOver || state.turn !== 1
      || state.currentTurn !== 'player' || state.heroPowerUsed
      || player.deck.some((card) => card.isOnBoard || card.isPlayedThisTurn)) {
    return false
  }
  const hand = player.deck.filter((card) => card.isOnHand)
  return hand.length > 0 && player.deck.filter((card) => !card.isTaken && !card.isOnHand).length >= hand.length
}

export function redrawOpeningHand(player: IGameStore['player']) {
  const hand = player.deck.filter((card) => card.isOnHand)
  const remaining = ensureOpeningPlay(player.deck.filter((card) => !card.isOnHand))
  let toDraw = hand.length
  return {
    ...player,
    deck: [
      ...remaining.map((card) => {
        if (card.isTaken || toDraw === 0) return card
        toDraw -= 1
        return { ...card, isOnHand: true, isTaken: true }
      }),
      ...hand.map((card) => ({ ...card, isOnHand: false, isTaken: false })),
    ],
  }
}
