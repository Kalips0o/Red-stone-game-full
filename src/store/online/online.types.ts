import type { CardAbility } from '@/card.types'

export interface OnlineCard {
  id: string
  name: string
  mana: number
  health: number
  attack: number
  type?: 'taunt'
  ability?: CardAbility
  imageUrl: string
  isOnHand: boolean
  isOnBoard: boolean
  isCanAttack: boolean
  isPlayedThisTurn: boolean
  hasWard?: boolean
}

export interface OnlineView {
  matchId: string
  you: {
    userId: string
    username: string
    heroId?: string
    health: number
    maxHealth?: number
    mana: number
    maxMana?: number
    deck: OnlineCard[]
  }
  opponent: {
    userId: string
    username: string
    heroId?: string
    health: number
    maxHealth?: number
    mana: number
    maxMana?: number
    handCount: number
    deckCount: number
    board: OnlineCard[]
  }
  currentTurn: 'you' | 'opponent'
  turn: number
  isGameOver: boolean
  winnerId: string | null
}
