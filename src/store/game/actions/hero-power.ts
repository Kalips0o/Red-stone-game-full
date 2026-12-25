import { POWER_COST, getHeroPower, getOpponentPower } from '@/constants/game/powers.constants'
import { getSelectedHero } from '@/store/hero/hero.store'
import type { IGameCard, IGameStore } from '../game.types'
import { useDamageStore } from './damage.store'
import { useSoundStore } from './hero-attack'
import { useRemoveCardStore } from './attack-card'

function heal(current: number, max: number, amount: number) {
  return Math.min(max, current + amount)
}

function hurtHero(health: number, amount: number) {
  return Math.max(0, health - amount)
}

function damageBoard(deck: IGameCard[], amount: number, onlyId?: string) {
  const next: IGameCard[] = []
  for (const card of deck) {
    if (!card.isOnBoard || (onlyId && card.id !== onlyId)) {
      next.push(card)
      continue
    }
    const health = card.health - amount
    useDamageStore.getState().addDamage(card.id, amount)
    if (health <= 0) {
      useRemoveCardStore.getState().addCardToRemove(card.id)
      continue
    }
    next.push({ ...card, health })
  }
  return next
}

function markGameOver(state: IGameStore): IGameStore {
  if (state.player.health <= 0 || state.opponent.health <= 0) {
    return { ...state, isGameOver: true }
  }
  return state
}

export function canUseHeroPower(state: IGameStore) {
  return (
    !state.isGameOver &&
    state.currentTurn === 'player' &&
    !state.heroPowerUsed &&
    state.player.mana >= POWER_COST &&
    state.player.health > 0 &&
    state.opponent.health > 0
  )
}

export function applyHeroPower(state: IGameStore): IGameStore {
  if (!canUseHeroPower(state)) {
    return state
  }

  const hero = getSelectedHero()
  const power = getHeroPower(hero.id)
  const player = { ...state.player, mana: state.player.mana - POWER_COST }
  const opponent = { ...state.opponent }

  if (power.id === 'astra') {
    player.health = heal(player.health, player.maxHealth, 3)
  } else if (power.id === 'mira') {
    opponent.health = hurtHero(opponent.health, 1)
    player.health = heal(player.health, player.maxHealth, 1)
    useDamageStore.getState().addDamage('opponent', 1)
    useSoundStore.getState().playOpponentScream()
  } else if (power.id === 'kai') {
    opponent.health = hurtHero(opponent.health, 2)
    useDamageStore.getState().addDamage('opponent', 2)
    useSoundStore.getState().playOpponentScream()
  } else if (power.id === 'bran') {
    player.health = heal(player.health, player.maxHealth, 4)
  }

  return markGameOver({
    ...state,
    player,
    opponent,
    heroPowerUsed: true,
  })
}

export function applyOpponentPower(state: IGameStore): IGameStore {
  if (
    state.isGameOver ||
    state.currentTurn !== 'opponent' ||
    state.opponentPowerUsed ||
    state.opponent.mana < POWER_COST ||
    state.player.health <= 0 ||
    state.opponent.health <= 0
  ) {
    return state
  }

  const power = getOpponentPower(state.stageId)
  const player = { ...state.player, deck: [...state.player.deck] }
  const opponent = { ...state.opponent, mana: state.opponent.mana - POWER_COST }

  if (power.id === 'training') {
    opponent.health = heal(opponent.health, opponent.maxHealth, 2)
  } else if (power.id === 'intern') {
    player.health = hurtHero(player.health, 1)
    useDamageStore.getState().addDamage('player', 1)
    useSoundStore.getState().playPlayerScream()
  } else if (power.id === 'devops') {
    const board = player.deck.filter((card) => card.isOnBoard)
    if (board.length > 0) {
      const target = board[Math.floor(Math.random() * board.length)]
      player.deck = damageBoard(player.deck, 1, target.id)
    } else {
      player.health = hurtHero(player.health, 1)
      useDamageStore.getState().addDamage('player', 1)
      useSoundStore.getState().playPlayerScream()
    }
  } else if (power.id === 'junior') {
    player.mana = Math.max(0, player.mana - 1)
  } else if (power.id === 'middle' || power.id === 'senior' || power.id === 'support') {
    player.health = hurtHero(player.health, 2)
    useDamageStore.getState().addDamage('player', 2)
    useSoundStore.getState().playPlayerScream()
  } else if (power.id === 'pm') {
    player.health = hurtHero(player.health, 1)
    opponent.health = heal(opponent.health, opponent.maxHealth, 1)
    useDamageStore.getState().addDamage('player', 1)
    useSoundStore.getState().playPlayerScream()
  } else if (power.id === 'lead') {
    player.deck = damageBoard(player.deck, 1)
  } else if (power.id === 'architect') {
    opponent.health = heal(opponent.health, opponent.maxHealth, 3)
  }

  return markGameOver({
    ...state,
    player,
    opponent,
    opponentPowerUsed: true,
  })
}
