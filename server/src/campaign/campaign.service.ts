import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import {
  CAMPAIGN_STAGES,
  isValidStage,
  MAX_CAMPAIGN_STAGE,
} from './campaign.stages'

@Injectable()
export class CampaignService {
  constructor(private readonly prisma: PrismaService) {}

  getStages() {
    return CAMPAIGN_STAGES
  }

  async getProgress(userId?: string) {
    const campaignCleared = userId
      ? (
          await this.prisma.user.findUnique({
            where: { id: userId },
            select: { campaignCleared: true },
          })
        )?.campaignCleared ?? 0
      : 0

    return {
      campaignCleared,
      unlockedStage: Math.min(campaignCleared + 1, MAX_CAMPAIGN_STAGE),
      stages: CAMPAIGN_STAGES.map((stage) => ({
        ...stage,
        unlocked: stage.id <= campaignCleared + 1,
        cleared: stage.id <= campaignCleared,
      })),
    }
  }

  async assertStageAvailable(userId: string, stageId: number) {
    if (!isValidStage(stageId)) {
      throw new BadRequestException('Unknown campaign stage')
    }

    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { campaignCleared: true },
    })

    if (stageId > user.campaignCleared + 1) {
      throw new ForbiddenException('This campaign stage is locked')
    }
  }

  async markCleared(userId: string, stageId: number) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { campaignCleared: true },
    })

    if (stageId <= user.campaignCleared) {
      return user.campaignCleared
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { campaignCleared: stageId },
      select: { campaignCleared: true },
    })

    return updated.campaignCleared
  }
}
