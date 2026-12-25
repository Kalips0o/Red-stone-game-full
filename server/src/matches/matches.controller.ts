import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common'
import { CurrentUser } from '../auth/current-user.decorator'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import type { JwtPayload } from '../auth/auth.types'
import { PveResultDto } from './dto/pve-result.dto'
import { MatchesService } from './matches.service'

@Controller('matches')
@UseGuards(JwtAuthGuard)
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Post('pve')
  recordPve(@CurrentUser() user: JwtPayload, @Body() dto: PveResultDto) {
    return this.matchesService.recordPveResult(user.sub, dto.won, dto.stageId)
  }

  @Get('history')
  history(@CurrentUser() user: JwtPayload) {
    return this.matchesService.getHistory(user.sub)
  }
}
