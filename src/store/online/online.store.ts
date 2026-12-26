import { io, type Socket } from 'socket.io-client'
import { create } from 'zustand'
import type { MatchReward } from '@/api/client'
import { EnumTypeCard } from '@/card.types'
import type { IGameCard, IGameStore, TPlayer } from '@/store/game/game.types'
import type { OnlineCard, OnlineView } from './online.types'
import { useHeroStore } from '@/store/hero/hero.store'
import { getCardBack } from '@/constants/game/campaign.constants'

interface OnlineStore extends IGameStore {
  socket: Socket | null
  view: OnlineView | null
  queueStatus: 'idle' | 'waiting' | 'found'
  error: string | null
  reward: MatchReward | null
  opponentName: string
  connect: () => void
  disconnect: () => void
  joinQueue: (characterId?: string | null) => void
  leaveQueue: () => void
  surrender: () => void
}

function toGameCard(card: OnlineCard, extras: Partial<IGameCard> = {}): IGameCard {
  return {
    id: card.id,
    name: card.name,
    mana: card.mana,
    health: card.health,
    attack: card.attack,
    type: card.type === 'taunt' ? EnumTypeCard.taunt : undefined,
    ability: card.ability,
    imageUrl: card.imageUrl,
    isTaken: true,
    isOnHand: card.isOnHand,
    isOnBoard: card.isOnBoard,
    isCanAttack: card.isCanAttack,
    isPlayedThisTurn: card.isPlayedThisTurn,
    hasWard: card.hasWard ?? false,
    isFrozen: false,
    ...extras,
  }
}

function hiddenHand(count: number): IGameCard[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `hidden-${index}`,
    name: 'Hidden',
    mana: 0,
    health: 0,
    attack: 0,
    imageUrl: getCardBack(undefined, true),
    isTaken: true,
    isOnHand: true,
    isOnBoard: false,
    isCanAttack: false,
    isPlayedThisTurn: false,
    hasWard: false,
    isFrozen: false,
  }))
}

function mapView(view: OnlineView | null) {
  if (!view) {
    return {
      player: { deck: [], health: 25, maxHealth: 25, mana: 1, maxMana: 6 },
      opponent: { deck: [], health: 25, maxHealth: 25, mana: 1, maxMana: 6 },
      currentTurn: 'player' as TPlayer,
      turn: 1,
      isGameOver: false,
      isGameStarted: false,
      isPlayerTurnNotified: true,
      opponentName: 'Opponent',
      stageId: 0,
      stageTitle: 'Online',
      aiDifficulty: 'normal' as const,
      heroPowerUsed: true,
      opponentPowerUsed: true,
      rage: 'calm' as const,
    }
  }

  return {
    player: {
      health: view.you.health,
      maxHealth: view.you.maxHealth ?? 25,
      mana: view.you.mana,
      maxMana: view.you.maxMana ?? 6,
      deck: view.you.deck.map((card) => toGameCard(card)),
    },
    opponent: {
      health: view.opponent.health,
      maxHealth: view.opponent.maxHealth ?? 25,
      mana: view.opponent.mana,
      maxMana: view.opponent.maxMana ?? 6,
      deck: [
        ...view.opponent.board.map((card) => toGameCard(card)),
        ...hiddenHand(view.opponent.handCount),
      ],
    },
    currentTurn: (view.currentTurn === 'you' ? 'player' : 'opponent') as TPlayer,
    turn: view.turn,
    isGameOver: view.isGameOver,
    isGameStarted: true,
    isPlayerTurnNotified: true,
    opponentName: view.opponent.username,
    stageId: 0,
    stageTitle: 'Online',
    aiDifficulty: 'normal' as const,
    heroPowerUsed: true,
    opponentPowerUsed: true,
    rage: 'calm' as const,
  }
}

export const useOnlineStore = create<OnlineStore>((set, get) => ({
  socket: null,
  view: null,
  queueStatus: 'idle',
  error: null,
  reward: null,
  opponentName: 'Opponent',
  player: { deck: [], health: 25, maxHealth: 25, mana: 1, maxMana: 6 },
  opponent: { deck: [], health: 25, maxHealth: 25, mana: 1, maxMana: 6 },
  stageId: 0,
  stageTitle: 'Online',
  aiDifficulty: 'normal',
  isGameStarted: false,
  isGameOver: false,
  currentTurn: 'player',
  turn: 1,
  isPlayerTurnNotified: true,
  heroPowerUsed: true,
  opponentPowerUsed: true,
  rage: 'calm',

  connect: () => {
    if (get().socket) {
      return
    }

    const socket = io({
      withCredentials: true,
      transports: ['websocket'],
    })

    socket.on('queue:waiting', () => set({ queueStatus: 'waiting', error: null }))
    socket.on('queue:left', () => set({ queueStatus: 'idle' }))
    socket.on('match:found', () => set({ queueStatus: 'found' }))
    socket.on('match:state', (view: OnlineView) => {
      set({
        view,
        queueStatus: 'found',
        ...mapView(view),
      })
    })
    socket.on('match:ended', (reward: MatchReward) => set({ reward }))
    socket.on('match:error', (payload: { message: string }) =>
      set({ error: payload.message }),
    )

    set({ socket })
  },

  disconnect: () => {
    get().socket?.disconnect()
    set({
      socket: null,
      view: null,
      queueStatus: 'idle',
      reward: null,
      error: null,
      ...mapView(null),
    })
  },

  joinQueue: (characterId) => {
    if (get().view && !get().isGameOver) {
      return
    }
    get().connect()
    get().socket?.emit('queue:join', {
      heroId: characterId ?? useHeroStore.getState().heroId ?? 'astra',
    })
    set({
      queueStatus: 'waiting',
      reward: null,
      error: null,
      view: null,
      isGameOver: false,
      isGameStarted: false,
    })
  },

  leaveQueue: () => {
    get().socket?.emit('queue:leave')
    set({ queueStatus: 'idle' })
  },

  startGame: () => undefined,
  playCard: (cardId) => get().socket?.emit('match:playCard', { cardId }),
  returnCard: (cardId) => get().socket?.emit('match:returnCard', { cardId }),
  attackCard: (attackerId, targetId) =>
    get().socket?.emit('match:attackCard', { attackerId, targetId }),
  attackHero: (attackerId) => get().socket?.emit('match:attackHero', { attackerId }),
  useHeroPower: () => undefined,
  endTurn: () => get().socket?.emit('match:endTurn'),
  surrender: () => get().socket?.emit('match:surrender'),
}))
