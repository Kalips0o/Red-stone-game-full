import { EnumTypeCard } from '@/card.types'
import { MAX_HAND_CARDS } from '@/constants/game/core.constants'
import type { IGameCard, IHero } from '../game.types'

export const boardOf = (deck: IGameCard[]) => deck.filter((card) => card.isOnBoard)

export const tauntsOf = (deck: IGameCard[]) => boardOf(deck).filter((card) => card.type === EnumTypeCard.taunt)

export function canBeAttacked(target: IGameCard, deck: IGameCard[]) {
  return target.isOnBoard && (target.type === EnumTypeCard.taunt || tauntsOf(deck).length === 0)
}

/** A ward swallows the whole first hit, so venom behind it never reaches the creature. */
export function hitCard(card: IGameCard, amount: number, isVenomous = false) {
  if (amount <= 0) return { card, dealt: 0 }
  if (card.hasWard) return { card: { ...card, hasWard: false }, dealt: 0 }
  const health = card.health - amount
  return { card: { ...card, health: isVenomous ? Math.min(0, health) : health }, dealt: amount }
}

export function healHero(hero: IHero, amount: number): { hero: IHero; healed: number } {
  const health = Math.min(hero.maxHealth, hero.health + amount)
  return { hero: { ...hero, health }, healed: health - hero.health }
}

export function replaceCard(deck: IGameCard[], card: IGameCard) {
  return card.health > 0
    ? deck.map((item) => (item.id === card.id ? card : item))
    : deck.filter((item) => item.id !== card.id)
}

/** The first turn has one mana and few cards cost one: make sure there is something to play. */
export function ensureOpeningPlay<T extends { mana: number }>(cards: T[]): T[] {
  if (cards.slice(0, MAX_HAND_CARDS).some((card) => card.mana <= 1)) return cards
  const index = cards.findIndex((card) => card.mana <= 1)
  if (index === -1) return cards
  const next = [...cards]
  const last = MAX_HAND_CARDS - 1
  ;[next[last], next[index]] = [next[index], next[last]]
  return next
}
