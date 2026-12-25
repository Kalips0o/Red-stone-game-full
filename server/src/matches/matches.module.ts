import { Module } from '@nestjs/common'
import { AuthModule } from '../auth/auth.module'
import { CampaignModule } from '../campaign/campaign.module'
import { MatchesController } from './matches.controller'
import { MatchesService } from './matches.service'

@Module({
  imports: [AuthModule, CampaignModule],
  controllers: [MatchesController],
  providers: [MatchesService],
  exports: [MatchesService],
})
export class MatchesModule {}
