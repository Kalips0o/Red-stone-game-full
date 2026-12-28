import { randomInt } from 'node:crypto'
import { Injectable } from '@nestjs/common'
import {
  attackCard,
  attackHero,
  createMatchState,
  endTurn,
  playCard,
  returnCard,
  surrender,
  toPlayerView,
} from './engine/engine'
import type { EngineState, PlayerView } from './engine/types'

export interface QueuedPlayer {
  userId: string
  username: string
  heroId: string
  socketId: string
}

interface LiveMatch {
  state: EngineState
  sockets: Record<string, string>
  isFriendly: boolean
}

/** A private table for two. It outlives the duel, so the same link works for a rematch. */
interface Room {
  code: string
  hostName: string
  hostHeroId: string
  members: Set<string>
  waiting: QueuedPlayer | null
  touchedAt: number
}

// No look-alikes such as 0/O and 1/I: the code can be dictated aloud.
const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const ROOM_CODE_LENGTH = 6
const ROOM_LIFETIME_MS = 3 * 60 * 60 * 1000

export class RoomError extends Error {
  constructor(readonly reason: 'not-found' | 'full') {
    super(reason)
  }
}

@Injectable()
export class GameService {
  private readonly queue: QueuedPlayer[] = []
  private readonly matches = new Map<string, LiveMatch>()
  private readonly userMatch = new Map<string, string>()
  private readonly rooms = new Map<string, Room>()

  createRoom(player: QueuedPlayer) {
    this.assertFree(player.userId)
    this.dropStaleRooms()
    this.removeFromQueue(player.userId)
    this.leaveRooms(player.userId)

    const code = this.newRoomCode()
    this.rooms.set(code, {
      code,
      hostName: player.username,
      hostHeroId: player.heroId,
      members: new Set([player.userId]),
      waiting: player,
      touchedAt: Date.now(),
    })
    return code
  }

  /** Returns the pair once both seats are taken, or null while the first player waits. */
  enterRoom(rawCode: string, player: QueuedPlayer) {
    this.assertFree(player.userId)
    this.dropStaleRooms()
    const room = this.rooms.get(rawCode.toUpperCase())
    if (!room) {
      throw new RoomError('not-found')
    }
    if (!room.members.has(player.userId) && room.members.size >= 2) {
      throw new RoomError('full')
    }

    this.removeFromQueue(player.userId)
    this.leaveRooms(player.userId)
    room.members.add(player.userId)
    room.touchedAt = Date.now()

    const opponent = room.waiting
    if (!opponent) {
      room.waiting = player
      return null
    }
    room.waiting = null
    return { opponent, player }
  }

  leaveRooms(userId: string) {
    for (const room of this.rooms.values()) {
      if (room.waiting?.userId === userId) {
        room.waiting = null
      }
    }
  }

  getRoomPreview(code: string) {
    this.dropStaleRooms()
    const room = this.rooms.get(code.toUpperCase())
    return room
      ? { code: room.code, hostName: room.hostName, hostHeroId: room.hostHeroId }
      : null
  }

  private newRoomCode() {
    let code: string
    do {
      code = Array.from(
        { length: ROOM_CODE_LENGTH },
        () => ROOM_ALPHABET[randomInt(ROOM_ALPHABET.length)],
      ).join('')
    } while (this.rooms.has(code))
    return code
  }

  private dropStaleRooms() {
    const deadline = Date.now() - ROOM_LIFETIME_MS
    for (const room of this.rooms.values()) {
      if (room.touchedAt < deadline) {
        this.rooms.delete(room.code)
      }
    }
  }

  private assertFree(userId: string) {
    if (this.userMatch.has(userId)) {
      throw new Error('You are already in a match')
    }
  }

  enqueue(player: QueuedPlayer) {
    this.removeFromQueue(player.userId)
    this.leaveRooms(player.userId)
    this.assertFree(player.userId)

    const opponent = this.queue.find((item) => item.userId !== player.userId)
    if (!opponent) {
      this.queue.push(player)
      return null
    }

    this.removeFromQueue(opponent.userId)
    return { opponent, player }
  }

  removeFromQueue(userId: string) {
    const index = this.queue.findIndex((item) => item.userId === userId)
    if (index >= 0) {
      this.queue.splice(index, 1)
    }
  }

  /** Closing an old tab must not take away the seat already held by a new one. */
  dropSocket(userId: string, socketId: string) {
    const index = this.queue.findIndex((item) => item.socketId === socketId)
    if (index >= 0) {
      this.queue.splice(index, 1)
    }
    for (const room of this.rooms.values()) {
      if (room.waiting?.userId === userId && room.waiting.socketId === socketId) {
        room.waiting = null
      }
    }
  }

  createLiveMatch(
    matchId: string,
    playerOne: QueuedPlayer,
    playerTwo: QueuedPlayer,
    isFriendly = false,
  ) {
    const state = createMatchState(
      matchId,
      { userId: playerOne.userId, username: playerOne.username, heroId: playerOne.heroId },
      { userId: playerTwo.userId, username: playerTwo.username, heroId: playerTwo.heroId },
    )

    this.matches.set(matchId, {
      state,
      sockets: {
        [playerOne.userId]: playerOne.socketId,
        [playerTwo.userId]: playerTwo.socketId,
      },
      isFriendly,
    })
    this.userMatch.set(playerOne.userId, matchId)
    this.userMatch.set(playerTwo.userId, matchId)
    return state
  }

  getMatchIdByUser(userId: string) {
    return this.userMatch.get(userId) ?? null
  }

  getLiveMatch(matchId: string) {
    return this.matches.get(matchId) ?? null
  }

  bindSocket(userId: string, socketId: string) {
    const matchId = this.userMatch.get(userId)
    if (!matchId) {
      return null
    }
    const live = this.matches.get(matchId)
    if (!live) {
      return null
    }
    live.sockets[userId] = socketId
    return live
  }

  applyAction(
    userId: string,
    action:
      | { type: 'playCard'; cardId: string }
      | { type: 'returnCard'; cardId: string }
      | { type: 'attackCard'; attackerId: string; targetId: string }
      | { type: 'attackHero'; attackerId: string }
      | { type: 'endTurn' }
      | { type: 'surrender' },
  ) {
    const matchId = this.userMatch.get(userId)
    if (!matchId) {
      throw new Error('You are not in a match')
    }

    const live = this.matches.get(matchId)
    if (!live) {
      throw new Error('Match not found')
    }

    switch (action.type) {
      case 'playCard':
        live.state = playCard(live.state, userId, action.cardId)
        break
      case 'returnCard':
        live.state = returnCard(live.state, userId, action.cardId)
        break
      case 'attackCard':
        live.state = attackCard(
          live.state,
          userId,
          action.attackerId,
          action.targetId,
        )
        break
      case 'attackHero':
        live.state = attackHero(live.state, userId, action.attackerId)
        break
      case 'endTurn':
        live.state = endTurn(live.state, userId)
        break
      case 'surrender':
        live.state = surrender(live.state, userId)
        break
    }

    return live
  }

  viewsForMatch(live: LiveMatch): Array<{ userId: string; view: PlayerView }> {
    return live.state.players.map((player) => ({
      userId: player.userId,
      view: toPlayerView(live.state, player.userId),
    }))
  }

  closeMatch(matchId: string) {
    const live = this.matches.get(matchId)
    if (!live) {
      return
    }

    for (const player of live.state.players) {
      this.userMatch.delete(player.userId)
    }
    this.matches.delete(matchId)
  }
}
