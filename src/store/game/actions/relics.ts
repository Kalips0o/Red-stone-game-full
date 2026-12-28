import { getRelic, type RelicId } from '@/constants/game/relics.constants'
import type { IGameCard, IGameStore } from '../game.types'
import { boardOf, healHero } from './combat'
import { damageBoard } from './damage-board'
import { useDamageStore } from './damage.store'

const COFFEE_MANA = 2
const ROLLBACK_HEAL = 7
const FORCE_PUSH_DAMAGE = 2
const RED_SHARD_ATTACK = 2
const EARLY_BUILD_TURNS = 2

const strongest = (cards: IGameCard[]) =>
  [...cards].sort((a, b) => b.attack - a.attack || b.health - a.health)[0]

const patchCard = (deck: IGameCard[], id: string, patch: Partial<IGameCard>) =>
  deck.map((card) => (card.id === id ? { ...card, ...patch } : card))

/** Each effect returns null when it would be wasted, so the charge is kept. */
const EFFECTS: Partial<Record<RelicId, (state: IGameStore) => Partial<IGameStore> | null>> = {
  coffee: ({ player }) => ({ player: { ...player, mana: player.mana + COFFEE_MANA } }),
  rollback: ({ player }) =>
    player.health < player.maxHealth ? { player: healHero(player, ROLLBACK_HEAL).hero } : null,
  review: ({ opponent }) => {
    const target = strongest(boardOf(opponent.deck).filter((card) => !card.isFrozen))
    return target
      ? { opponent: { ...opponent, deck: patchCard(opponent.deck, target.id, { isFrozen: true }) } }
      : null
  },
  duck: ({ player }) => {
    const target = strongest(boardOf(player.deck).filter((card) => !card.hasWard))
    return target
      ? { player: { ...player, deck: patchCard(player.deck, target.id, { hasWard: true }) } }
      : null
  },
  forcepush: ({ opponent }) =>
    boardOf(opponent.deck).length > 0
      ? { opponent: { ...opponent, deck: damageBoard(opponent.deck, FORCE_PUSH_DAMAGE) } }
      : null,
}

const hasUnused = (state: IGameStore, id: RelicId) =>
  state.relics.includes(id) && !state.usedRelics.includes(id)

export function canUseRelic(state: IGameStore, id: RelicId) {
  if (!hasUnused(state, id) || getRelic(id)?.kind !== 'active') return false
  if (state.isGameOver || state.currentTurn !== 'player') return false
  if (id === 'rollback') return state.player.health < state.player.maxHealth
  if (id === 'review') return boardOf(state.opponent.deck).some((card) => !card.isFrozen)
  if (id === 'duck') return boardOf(state.player.deck).some((card) => !card.hasWard)
  if (id === 'forcepush') return boardOf(state.opponent.deck).length > 0
  return true
}

export function applyRelic(state: IGameStore, id: RelicId): IGameStore {
  if (!canUseRelic(state, id)) return state
  const change = EFFECTS[id]?.(state)
  if (!change) return state
  if (id === 'rollback' && change.player) {
    useDamageStore.getState().addHeal('player', change.player.health - state.player.health)
  }
  return { ...state, ...change, usedRelics: [...state.usedRelics, id] }
}

/** The backup turns the first lethal hit into one point of health. */
export function surviveWithBackup(state: IGameStore): IGameStore {
  if (state.player.health > 0 || !hasUnused(state, 'backup')) return state
  return {
    ...state,
    player: { ...state.player, health: 1 },
    usedRelics: [...state.usedRelics, 'backup'],
    isGameOver: state.opponent.health <= 0,
  }
}

export function earlyBuildMana(relics: RelicId[], turn: number) {
  return relics.includes('earlybuild') && turn <= EARLY_BUILD_TURNS ? 1 : 0
}

export function answerRage(state: IGameStore): IGameStore {
  if (!hasUnused(state, 'redshard')) return state
  return {
    ...state,
    player: {
      ...state.player,
      deck: state.player.deck.map((card) =>
        card.isOnBoard ? { ...card, attack: card.attack + RED_SHARD_ATTACK } : card,
      ),
    },
    usedRelics: [...state.usedRelics, 'redshard'],
  }
}
