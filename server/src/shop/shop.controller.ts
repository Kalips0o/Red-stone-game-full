import { Body, Controller, Post, Put, UseGuards } from '@nestjs/common'
import type { JwtPayload } from '../auth/auth.types'
import { CurrentUser } from '../auth/current-user.decorator'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { BuyRelicDto } from './dto/buy-relic.dto'
import { EquipRelicsDto } from './dto/equip-relics.dto'
import { ShopService } from './shop.service'

@Controller('shop')
@UseGuards(JwtAuthGuard)
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Post('relics')
  async buy(@CurrentUser() user: JwtPayload, @Body() dto: BuyRelicDto) {
    return { user: await this.shopService.buy(user.sub, dto.relicId) }
  }

  @Put('equipped')
  async equip(@CurrentUser() user: JwtPayload, @Body() dto: EquipRelicsDto) {
    return { user: await this.shopService.equip(user.sub, dto.relicIds) }
  }
}
