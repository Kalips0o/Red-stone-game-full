import { Controller, Get, Req, UseGuards } from '@nestjs/common'
import type { Request } from 'express'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { CampaignService } from './campaign.service'

@Controller('campaign')
export class CampaignController {
  constructor(private readonly campaignService: CampaignService) {}

  @Get()
  getPublicCampaign() {
    return this.campaignService.getProgress()
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMyCampaign(@Req() request: Request) {
    return this.campaignService.getProgress(request.user?.sub)
  }
}
