import { Logger } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets'
import type { Server, Socket } from 'socket.io'
import { JwtPayload } from '../auth/auth.types'
import { MatchesService } from '../matches/matches.service'
import { UsersService } from '../users/users.service'
import { GameService, RoomError, type QueuedPlayer } from './game.service'
import { clientOrigins } from '../config/origins'

interface AuthedSocket extends Socket {
  data: {
    user?: JwtPayload
  }
}

@WebSocketGateway({
  cors: {
    origin: clientOrigins(),
    credentials: true,
  },
})
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server

  private readonly logger = new Logger(GameGateway.name)
  private readonly disconnectTimers = new Map<string, NodeJS.Timeout>()

  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
    private readonly gameService: GameService,
    private readonly matchesService: MatchesService,
  ) {}

  async handleConnection(client: AuthedSocket) {
    try {
      const token = this.extractToken(client)
      if (!token) {
        client.disconnect()
        return
      }

      const payload = await this.jwtService.verifyAsync<JwtPayload>(token)
      client.data.user = payload
      await client.join(payload.sub)

      const live = this.gameService.bindSocket(payload.sub, client.id)
      const timer = this.disconnectTimers.get(payload.sub)
      if (timer) {
        clearTimeout(timer)
        this.disconnectTimers.delete(payload.sub)
      }

      if (live) {
        client.emit('match:state', this.viewFor(live, payload.sub))
      }
    } catch (error) {
      this.logger.warn(`Socket auth failed: ${String(error)}`)
      client.disconnect()
    }
  }

  handleDisconnect(client: AuthedSocket) {
    const user = client.data.user
    if (!user) {
      return
    }

    this.gameService.dropSocket(user.sub, client.id)
    const matchId = this.gameService.getMatchIdByUser(user.sub)
    if (!matchId) {
      return
    }

    const live = this.gameService.getLiveMatch(matchId)
    if (live && live.sockets[user.sub] !== client.id) {
      return
    }

    const timer = setTimeout(() => {
      void this.finishByDisconnect(user.sub, matchId)
    }, 20000)
    this.disconnectTimers.set(user.sub, timer)
  }

  @SubscribeMessage('queue:join')
  async joinQueue(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body?: { heroId?: string },
  ) {
    try {
      const pair = this.gameService.enqueue(await this.seatPlayer(client, body?.heroId))
      if (!pair) {
        client.emit('queue:waiting')
        return
      }
      await this.startMatch(pair, false)
    } catch (error) {
      client.emit('match:error', { message: this.errorMessage(error) })
    }
  }

  @SubscribeMessage('room:create')
  async createRoom(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body?: { heroId?: string },
  ) {
    try {
      const code = this.gameService.createRoom(await this.seatPlayer(client, body?.heroId))
      client.emit('room:waiting', { code })
    } catch (error) {
      client.emit('match:error', { message: this.errorMessage(error) })
    }
  }

  @SubscribeMessage('room:enter')
  async enterRoom(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body?: { code?: string; heroId?: string },
  ) {
    try {
      const code = String(body?.code ?? '')
      const pair = this.gameService.enterRoom(code, await this.seatPlayer(client, body?.heroId))
      if (!pair) {
        client.emit('room:waiting', { code: code.toUpperCase() })
        return
      }
      await this.startMatch(pair, true)
    } catch (error) {
      if (error instanceof RoomError) {
        client.emit('room:error', { reason: error.reason })
        return
      }
      client.emit('match:error', { message: this.errorMessage(error) })
    }
  }

  @SubscribeMessage('room:leave')
  leaveRoom(@ConnectedSocket() client: AuthedSocket) {
    if (client.data.user) {
      this.gameService.leaveRooms(client.data.user.sub)
    }
  }

  /** The first message may arrive before `handleConnection` has checked the token. */
  private async seatPlayer(client: AuthedSocket, heroId?: string): Promise<QueuedPlayer> {
    const token = this.extractToken(client)
    if (!client.data.user && token) {
      client.data.user = await this.jwtService.verifyAsync<JwtPayload>(token)
    }
    const user = this.requireUser(client)
    await client.join(user.sub)
    const profile = await this.usersService.findById(user.sub)
    if (!profile) {
      throw new Error('User not found')
    }
    return {
      userId: profile.id,
      username: profile.username,
      heroId: heroId ?? 'astra',
      socketId: client.id,
    }
  }

  private async startMatch(
    pair: { opponent: QueuedPlayer; player: QueuedPlayer },
    isFriendly: boolean,
  ) {
    const match = await this.matchesService.createPvpMatch(
      pair.opponent.userId,
      pair.player.userId,
    )
    this.gameService.createLiveMatch(match.id, pair.opponent, pair.player, isFriendly)
    const live = this.gameService.getLiveMatch(match.id)!

    for (const player of live.state.players) {
      const opponent = live.state.players.find(
        (item) => item.userId !== player.userId,
      )
      this.server.to(player.userId).emit('match:found', {
        matchId: live.state.matchId,
        opponent: opponent
          ? { userId: opponent.userId, username: opponent.username }
          : null,
      })
      this.server.to(player.userId).emit('match:state', this.viewFor(live, player.userId))
    }
  }

  @SubscribeMessage('queue:leave')
  leaveQueue(@ConnectedSocket() client: AuthedSocket) {
    const user = this.requireUser(client)
    this.gameService.removeFromQueue(user.sub)
    client.emit('queue:left')
  }

  @SubscribeMessage('match:playCard')
  playCard(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { cardId: string },
  ) {
    this.runAction(client, { type: 'playCard', cardId: body.cardId })
  }

  @SubscribeMessage('match:returnCard')
  returnCard(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { cardId: string },
  ) {
    this.runAction(client, { type: 'returnCard', cardId: body.cardId })
  }

  @SubscribeMessage('match:attackCard')
  attackCard(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { attackerId: string; targetId: string },
  ) {
    this.runAction(client, {
      type: 'attackCard',
      attackerId: body.attackerId,
      targetId: body.targetId,
    })
  }

  @SubscribeMessage('match:attackHero')
  attackHero(
    @ConnectedSocket() client: AuthedSocket,
    @MessageBody() body: { attackerId: string },
  ) {
    this.runAction(client, { type: 'attackHero', attackerId: body.attackerId })
  }

  @SubscribeMessage('match:endTurn')
  endTurn(@ConnectedSocket() client: AuthedSocket) {
    this.runAction(client, { type: 'endTurn' })
  }

  @SubscribeMessage('match:surrender')
  surrender(@ConnectedSocket() client: AuthedSocket) {
    this.runAction(client, { type: 'surrender' })
  }

  private async runAction(
    client: AuthedSocket,
    action: Parameters<GameService['applyAction']>[1],
  ) {
    const user = this.requireUser(client)
    try {
      const live = this.gameService.applyAction(user.sub, action)
      this.broadcastState(live)

      if (live.state.isGameOver) {
        const result = await this.matchesService.finishMatch(
          live.state.matchId,
          live.state.winnerId,
          live.isFriendly,
        )
        for (const reward of result.rewards) {
          this.server.to(reward.id).emit('match:ended', reward)
        }
        this.gameService.closeMatch(live.state.matchId)
      }
    } catch (error) {
      client.emit('match:error', { message: this.errorMessage(error) })
    }
  }

  private async finishByDisconnect(userId: string, matchId: string) {
    const live = this.gameService.getLiveMatch(matchId)
    if (!live || live.state.isGameOver) {
      return
    }

    live.state = this.gameService.applyAction(userId, { type: 'surrender' }).state
    this.broadcastState(live)
    const result = await this.matchesService.finishMatch(
      live.state.matchId,
      live.state.winnerId,
      live.isFriendly,
    )
    for (const reward of result.rewards) {
      this.server.to(reward.id).emit('match:ended', reward)
    }
    this.gameService.closeMatch(matchId)
  }

  private broadcastState(live: NonNullable<ReturnType<GameService['getLiveMatch']>>) {
    for (const { userId, view } of this.gameService.viewsForMatch(live)) {
      this.server.to(userId).emit('match:state', view)
    }
  }

  private viewFor(
    live: NonNullable<ReturnType<GameService['getLiveMatch']>>,
    userId: string,
  ) {
    return this.gameService
      .viewsForMatch(live)
      .find((item) => item.userId === userId)?.view
  }

  private requireUser(client: AuthedSocket) {
    if (!client.data.user) {
      throw new Error('Authentication required')
    }
    return client.data.user
  }

  private extractToken(client: Socket) {
    const authToken = client.handshake.auth?.token as string | undefined
    if (authToken) {
      return authToken
    }

    const cookieHeader = client.handshake.headers.cookie
    if (!cookieHeader) {
      return null
    }

    const cookies = Object.fromEntries(
      cookieHeader.split(';').map((part) => {
        const [key, ...rest] = part.trim().split('=')
        return [key, rest.join('=')]
      }),
    )
    return cookies.access_token ?? null
  }

  private errorMessage(error: unknown) {
    return error instanceof Error ? error.message : 'Unexpected error'
  }
}
