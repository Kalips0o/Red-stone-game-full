import { POWER_COST, getHeroPower, getHeroPowerMatchLimit, getOpponentPower } from '@/constants/game/powers.constants'
import { getSelectedHero } from '@/store/hero/hero.store'
import type { IGameStore } from '../game.types'
import { damageBoard } from './damage-board'
import { useDamageStore } from './damage.store'
import { useSoundStore } from './hero-attack'
import { useOpponentLineStore } from './opponent-line.store'
import { surviveWithBackup } from './relics'

const HEAL_ONLY_POWERS = ['astra', 'bran']

function heal(current: number, max: number, amount: number) {
  return Math.min(max, current + amount)
}

function hurtHero(health: number, amount: number) {
  return Math.max(0, health - amount)
}

function markGameOver(state: IGameStore): IGameStore {
  if (state.player.health <= 0 || state.opponent.health <= 0) {
    return { ...state, isGameOver: true }
  }
  return state
}

export function canUseHeroPower(state: IGameStore) {
  const heroId = getSelectedHero().id
  const matchLimit = getHeroPowerMatchLimit(heroId)
  const isWasted =
    state.player.health >= state.player.maxHealth && HEAL_ONLY_POWERS.includes(heroId)
  return (
    !isWasted &&
    !state.isGameOver &&
    state.currentTurn === 'player' &&
    !state.heroPowerUsed &&
    (matchLimit === null || state.heroPowerUsesLeft > 0) &&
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
  useDamageStore.getState().addHeal('player', player.health - state.player.health)

  const matchLimit = getHeroPowerMatchLimit(hero.id)
  return markGameOver({
    ...state,
    player,
    opponent,
    heroPowerUsed: true,
    heroPowerUsesLeft: matchLimit === null ? state.heroPowerUsesLeft : state.heroPowerUsesLeft - 1,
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
  useOpponentLineStore.getState().say(power)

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
    player.manaDebt = (player.manaDebt ?? 0) + 1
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
  } else if (power.id === 'boss') {
    player.health = hurtHero(player.health, 3)
    useDamageStore.getState().addDamage('player', 3)
    useSoundStore.getState().playPlayerScream()
  }

  useDamageStore.getState().addHeal('opponent', opponent.health - state.opponent.health)

  return surviveWithBackup(markGameOver({
    ...state,
    player,
    opponent,
    opponentPowerUsed: true,
  }))
}
