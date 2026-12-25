import type { CardAbility, CardType } from '../cards'

export const MAX_MANA = 6
export const MAX_HP = 25
export const MAX_HAND_CARDS = 6
export const MAX_BOARD_CARDS = 6

export interface EngineCard {
  id: string
  catalogId: number
  name: string
  mana: number
  health: number
  attack: number
  type?: CardType
  ability?: CardAbility
  imageUrl: string
  isTaken: boolean
  isOnHand: boolean
  isOnBoard: boolean
  isCanAttack: boolean
  isPlayedThisTurn: boolean
  hasWard: boolean
}

export interface EnginePlayer {
  userId: string
  username: string
  heroId: string
  health: number
  maxHealth: number
  mana: number
  maxMana: number
  deck: EngineCard[]
}

export interface EngineState {
  matchId: string
  players: [EnginePlayer, EnginePlayer]
  currentPlayerIndex: 0 | 1
  turn: number
  isGameOver: boolean
  winnerId: string | null
}

export interface PublicCard {
  id: string
  name: string
  mana: number
  health: number
  attack: number
  type?: CardType
  ability?: CardAbility
  imageUrl: string
  isOnHand: boolean
  isOnBoard: boolean
  isCanAttack: boolean
  isPlayedThisTurn: boolean
  hasWard: boolean
}

export interface PlayerView {
  matchId: string
  you: {
    userId: string
    username: string
    heroId: string
    health: number
    maxHealth: number
    mana: number
    maxMana: number
    deck: PublicCard[]
  }
  opponent: {
    userId: string
    username: string
    heroId: string
    health: number
    maxHealth: number
    mana: number
    maxMana: number
    handCount: number
    deckCount: number
    board: PublicCard[]
  }
  currentTurn: 'you' | 'opponent'
  turn: number
  isGameOver: boolean
  winnerId: string | null
}
