import type { IGameCard } from '../game.types'
import { boardOf, hitCard, replaceCard } from './combat'
import { useDamageStore } from './damage.store'

export function damageBoard(deck: IGameCard[], amount: number, onlyId?: string) {
  return boardOf(deck).reduce((next, card) => {
    if (onlyId && card.id !== onlyId) return next
    const { card: hurt, dealt } = hitCard(card, amount)
    useDamageStore.getState().addDamage(card.id, dealt)
    return replaceCard(next, hurt)
  }, deck)
}
