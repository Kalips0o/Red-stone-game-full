import { Controller, Get, NotFoundException, Param } from '@nestjs/common'
import { GameService } from './game.service'

@Controller('rooms')
export class RoomsController {
  constructor(private readonly gameService: GameService) {}

  /** Lets a guest see who is calling before signing in. */
  @Get(':code')
  preview(@Param('code') code: string) {
    const room = this.gameService.getRoomPreview(code)
    if (!room) {
      throw new NotFoundException('Room not found')
    }
    return room
  }
}
