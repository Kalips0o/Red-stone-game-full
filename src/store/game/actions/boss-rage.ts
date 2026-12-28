import { CARDS } from '@/constants/game/cards.constants'
import { MAX_BOARD_CARDS } from '@/constants/game/core.constants'
import type { IGameCard, IGameStore, IHero } from '../game.types'
import { boardOf, healHero, hitCard, replaceCard } from './combat'
import { useDamageStore } from './damage.store'
import { useSoundStore } from './hero-attack'
import { answerRage } from './relics'

type Sides = Pick<IGameStore, 'player' | 'opponent'>

const byAttack = (a: IGameCard, b: IGameCard) => b.attack - a.attack || b.health - a.health

function strikeCard(hero: IHero, card: IGameCard, amount: number): IHero {
  const { card: next, dealt } = hitCard(card, amount)
  useDamageStore.getState().addDamage(card.id, dealt)
  return { ...hero, deck: replaceCard(hero.deck, next) }
}

/** Rage scares but never finishes: the hero always keeps the last point of health. */
function strikePlayer(player: IHero, amount: number) {
  const dealt = Math.min(amount, player.health - 1)
  if (dealt <= 0) return { player, dealt: 0 }
  useDamageStore.getState().addDamage('player', dealt)
  useSoundStore.getState().playPlayerScream()
  return { player: { ...player, health: player.health - dealt }, dealt }
}

function healOpponent(opponent: IHero, amount: number) {
  const { hero, healed } = healHero(opponent, amount)
  useDamageStore.getState().addHeal('opponent', healed)
  return hero
}

const EFFECTS: Record<number, (sides: Sides) => Sides> = {
  1: ({ player, opponent }) => {
    const room = MAX_BOARD_CARDS - boardOf(opponent.deck).length
    const called = opponent.deck
      .filter((card) => !card.isOnBoard)
      .sort((a, b) => a.mana - b.mana)
      .slice(0, Math.min(2, room))
      .map((card) => card.id)
    return {
      player,
      opponent: {
        ...opponent,
        deck: opponent.deck.map((card) => (called.includes(card.id)
          ? { ...card, isTaken: true, isOnHand: false, isOnBoard: true, isPlayedThisTurn: true, hasWard: card.ability === 'ward' }
          : card)),
      },
    }
  },
  2: (sides) => {
    const strikeAll = (hero: IHero) => boardOf(hero.deck).reduce((next, card) => strikeCard(next, card, 2), hero)
    return { player: strikeAll(sides.player), opponent: strikeAll(sides.opponent) }
  },
  3: ({ player, opponent }) => {
    const weakest = boardOf(player.deck).sort(byAttack).pop()
    if (!weakest || boardOf(opponent.deck).length >= MAX_BOARD_CARDS) {
      return { player: { ...player, manaDebt: (player.manaDebt ?? 0) + 1 }, opponent }
    }
    return {
      player: { ...player, deck: player.deck.filter((card) => card.id !== weakest.id) },
      opponent: {
        ...opponent,
        deck: [...opponent.deck, { ...weakest, id: `${weakest.id}-stolen`, isCanAttack: false, isPlayedThisTurn: true }],
      },
    }
  },
  4: (sides) => {
    let player = sides.player
    for (let bolt = 0; bolt < 3; bolt += 1) {
      const targets = boardOf(player.deck)
      const target = targets[Math.floor(Math.random() * (targets.length + 1))]
      player = target ? strikeCard(player, target, 2) : strikePlayer(player, 2).player
    }
    return { ...sides, player }
  },
  5: (sides) => ({ ...sides, player: { ...sides.player, manaDebt: (sides.player.manaDebt ?? 0) + 2 } }),
  6: (sides) => {
    const frozen = boardOf(sides.player.deck).sort(byAttack).slice(0, 2).map((card) => card.id)
    return {
      ...sides,
      player: {
        ...sides.player,
        deck: sides.player.deck.map((card) => (frozen.includes(card.id) ? { ...card, isFrozen: true } : card)),
      },
    }
  },
  7: (sides) => {
    const { player, dealt } = strikePlayer(sides.player, 4)
    return { player, opponent: healOpponent(sides.opponent, dealt) }
  },
  8: ({ player, opponent }) => ({
    player,
    opponent: boardOf(opponent.deck).length === 0
      ? healOpponent(opponent, 6)
      : {
          ...opponent,
          deck: opponent.deck.map((card) => (card.isOnBoard ? { ...card, health: card.health + 2, hasWard: true } : card)),
        },
  }),
  9: ({ player, opponent }) => {
    const strongest = boardOf(player.deck).sort(byAttack)[0]
    if (!strongest) return { player, opponent: healOpponent(opponent, 5) }
    const origin = CARDS.find((card) => card.name === strongest.name)
    return {
      player: {
        ...player,
        deck: player.deck.map((card) => (card.id === strongest.id
          ? { ...card, ...origin, isOnBoard: false, isOnHand: true, isCanAttack: false, isPlayedThisTurn: false, hasWard: false, isFrozen: false }
          : card)),
      },
      opponent,
    }
  },
  10: ({ player, opponent }) => {
    const weakest = boardOf(player.deck).sort(byAttack).pop()
    if (!weakest) {
      const { player: hurt } = strikePlayer(player, 3)
      return { player: hurt, opponent: healOpponent(opponent, 4) }
    }
    const { card, dealt } = hitCard(weakest, 99)
    useDamageStore.getState().addDamage(weakest.id, dealt)
    return {
      player: { ...player, deck: replaceCard(player.deck, card) },
      opponent: healOpponent(opponent, 4),
    }
  },
}

export function shouldRage(state: IGameStore) {
  return state.rage === 'calm'
    && state.stageId in EFFECTS
    && !state.isGameOver
    && state.opponent.health > 0
    && state.opponent.health * 2 <= state.opponent.maxHealth
}

export function applyBossRage(state: IGameStore): IGameStore {
  const effect = EFFECTS[state.stageId]
  return answerRage({ ...state, ...effect?.({ player: state.player, opponent: state.opponent }), rage: 'raging' })
}
