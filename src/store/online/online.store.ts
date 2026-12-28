import { io, type Socket } from 'socket.io-client'
import { create } from 'zustand'
import { socketUrl } from '@/api/base-url'
import { api, type MatchReward } from '@/api/client'
import { useNotificationStore } from '@/store/notiffication/notification.store'
import { EnumTypeCard } from '@/card.types'
import type { IGameCard, IGameStore, TPlayer } from '@/store/game/game.types'
import type { OnlineCard, OnlineView } from './online.types'
import { useHeroStore } from '@/store/hero/hero.store'
import { getCardBack } from '@/constants/game/campaign.constants'
import { cueOnlineSounds } from './battle-sounds'

interface OnlineStore extends IGameStore {
  socket: Socket | null
  view: OnlineView | null
  queueStatus: 'idle' | 'waiting' | 'found'
  error: string | null
  reward: MatchReward | null
  opponentName: string
  /** Code of the private table where the player is waiting for a friend. */
  roomCode: string | null
  roomError: 'not-found' | 'full' | null
  connect: () => void
  disconnect: () => void
  joinQueue: (characterId?: string | null) => void
  createRoom: (characterId?: string | null) => void
  enterRoom: (code: string, characterId?: string | null) => void
  leaveQueue: () => void
  clearMatch: () => void
  surrender: () => void
}

type SeatRequest =
  | { event: 'queue:join'; payload: { heroId: string } }
  | { event: 'room:create'; payload: { heroId: string } }
  | { event: 'room:enter'; payload: { heroId: string; code: string } }

/** Repeated after a reconnect: the server frees the seat when the socket drops. */
let seatRequest: SeatRequest | null = null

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
      heroPowerUsesLeft: 0,
      opponentPowerUsed: true,
      rage: 'calm' as const,
      relics: [],
      usedRelics: [],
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
    heroPowerUsesLeft: 0,
    opponentPowerUsed: true,
    rage: 'calm' as const,
  }
}

export const useOnlineStore = create<OnlineStore>((set, get) => {
  const takeSeat = (request: SeatRequest) => {
    if (get().view && !get().isGameOver) {
      return
    }
    seatRequest = request
    get().connect()
    const socket = get().socket
    // Before the first connection the `connect` handler sends the request.
    if (socket?.connected) {
      socket.emit(request.event, request.payload)
    }
    set({
      queueStatus: 'waiting',
      reward: null,
      error: null,
      roomError: null,
      roomCode: request.event === 'room:enter' ? request.payload.code : null,
      view: null,
      isGameOver: false,
      isGameStarted: false,
    })
  }

  const heroOrDefault = (characterId?: string | null) =>
    characterId ?? useHeroStore.getState().heroId ?? 'astra'

  return {
  socket: null,
  roomCode: null,
  roomError: null,
  relics: [],
  usedRelics: [],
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
  heroPowerUsesLeft: 0,
  opponentPowerUsed: true,
  rage: 'calm',

  connect: () => {
    if (get().socket) {
      return
    }

    const socket = io(socketUrl(), {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      auth: (cb) => {
        void api
          .socketToken()
          .then(({ token }) => cb({ token }))
          .catch(() => cb({}))
      },
    })

    socket.on('connect', () => {
      set({ error: null })
      if (seatRequest) {
        socket.emit(seatRequest.event, seatRequest.payload)
      }
    })
    socket.on('connect_error', (err) => {
      set({ error: err.message, queueStatus: 'idle' })
    })
    socket.on('queue:waiting', () => set({ queueStatus: 'waiting', error: null }))
    socket.on('queue:left', () => set({ queueStatus: 'idle' }))
    socket.on('room:waiting', ({ code }: { code: string }) => {
      if (seatRequest?.event === 'room:create') {
        seatRequest = { event: 'room:enter', payload: { ...seatRequest.payload, code } }
      }
      set({ roomCode: code, roomError: null, queueStatus: 'waiting', error: null })
    })
    socket.on('room:error', ({ reason }: { reason: 'not-found' | 'full' }) => {
      seatRequest = null
      set({ roomError: reason, roomCode: null, queueStatus: 'idle' })
    })
    socket.on('match:found', () => {
      seatRequest = null
      set({ queueStatus: 'found' })
    })
    socket.on('match:state', (view: OnlineView) => {
      const previous = get().view
      cueOnlineSounds(previous, view)
      set({
        view,
        queueStatus: 'found',
        ...mapView(view),
      })
      if (view.isGameOver) {
        return
      }
      if (!previous || previous.currentTurn !== view.currentTurn) {
        useNotificationStore
          .getState()
          .show(view.currentTurn === 'you' ? 'player-turn' : 'opponent-turn')
      }
    })
    socket.on('match:ended', (reward: MatchReward) => set({ reward }))
    socket.on('match:error', (payload: { message: string }) =>
      set({ error: payload.message }),
    )

    set({ socket })
  },

  disconnect: () => {
    seatRequest = null
    get().socket?.disconnect()
    set({
      socket: null,
      roomCode: null,
      roomError: null,
      view: null,
      queueStatus: 'idle',
      reward: null,
      error: null,
      ...mapView(null),
    })
  },

  joinQueue: (characterId) =>
    takeSeat({ event: 'queue:join', payload: { heroId: heroOrDefault(characterId) } }),

  createRoom: (characterId) =>
    takeSeat({ event: 'room:create', payload: { heroId: heroOrDefault(characterId) } }),

  enterRoom: (code, characterId) =>
    takeSeat({ event: 'room:enter', payload: { code, heroId: heroOrDefault(characterId) } }),

  leaveQueue: () => {
    seatRequest = null
    const socket = get().socket
    if (socket?.connected) {
      socket.emit('queue:leave')
      socket.emit('room:leave')
    }
    const state = get()
    if (!state.view && state.queueStatus === 'idle' && !state.roomCode && !state.reward) {
      return
    }
    set({
      queueStatus: 'idle',
      roomCode: null,
      roomError: null,
      view: null,
      reward: null,
      error: null,
      ...mapView(null),
    })
  },

  clearMatch: () => {
    set({
      view: null,
      reward: null,
      error: null,
      ...mapView(null),
    })
  },

  startGame: () => undefined,
  playCard: (cardId) => get().socket?.emit('match:playCard', { cardId }),
  returnCard: (cardId) => get().socket?.emit('match:returnCard', { cardId }),
  attackCard: (attackerId, targetId) =>
    get().socket?.emit('match:attackCard', { attackerId, targetId }),
  attackHero: (attackerId) => get().socket?.emit('match:attackHero', { attackerId }),
  useHeroPower: () => undefined,
  useRelic: () => undefined,
  endTurn: () => get().socket?.emit('match:endTurn'),
  surrender: () => get().socket?.emit('match:surrender'),
  }
})
