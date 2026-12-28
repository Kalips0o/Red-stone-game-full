import { Module } from '@nestjs/common'
import { AuthModule } from '../auth/auth.module'
import { MatchesModule } from '../matches/matches.module'
import { UsersModule } from '../users/users.module'
import { GameGateway } from './game.gateway'
import { GameService } from './game.service'
import { RoomsController } from './rooms.controller'

@Module({
  imports: [AuthModule, UsersModule, MatchesModule],
  controllers: [RoomsController],
  providers: [GameService, GameGateway],
})
export class GameModule {}
