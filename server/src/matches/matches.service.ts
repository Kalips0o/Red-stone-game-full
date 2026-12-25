import { Injectable } from '@nestjs/common'
import { MatchMode, MatchStatus } from '@prisma/client'
import { CampaignService } from '../campaign/campaign.service'
import { PrismaService } from '../prisma/prisma.service'
import { applyXp, LOSS_XP, WIN_XP } from '../progression/progression'

@Injectable()
export class MatchesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly campaignService: CampaignService,
  ) {}

  async createPvpMatch(playerOneId: string, playerTwoId: string) {
    return this.prisma.match.create({
      data: {
        mode: MatchMode.PVP,
        playerOneId,
        playerTwoId,
      },
    })
  }

  async finishMatch(matchId: string, winnerId: string | null) {
    const match = await this.prisma.match.update({
      where: { id: matchId },
      data: {
        status: MatchStatus.FINISHED,
        winnerId,
        finishedAt: new Date(),
      },
    })

    const playerIds = [match.playerOneId, match.playerTwoId].filter(
      (id): id is string => Boolean(id),
    )

    const rewards = []
    for (const playerId of playerIds) {
      const won = winnerId === playerId
      rewards.push(await this.applyMatchReward(playerId, won))
    }

    return { match, rewards }
  }

  async recordPveResult(userId: string, won: boolean, stageId?: number) {
    if (stageId) {
      await this.campaignService.assertStageAvailable(userId, stageId)
    }

    const match = await this.prisma.match.create({
      data: {
        mode: MatchMode.PVE,
        status: MatchStatus.FINISHED,
        playerOneId: userId,
        winnerId: won ? userId : null,
        stageId,
        finishedAt: new Date(),
      },
    })

    const reward = await this.applyMatchReward(userId, won)
    const campaignCleared =
      won && stageId
        ? await this.campaignService.markCleared(userId, stageId)
        : undefined

    return {
      match,
      reward: {
        ...reward,
        campaignCleared,
        unlockedStage: campaignCleared ? campaignCleared + 1 : undefined,
      },
    }
  }

  async getHistory(userId: string) {
    return this.prisma.match.findMany({
      where: {
        OR: [{ playerOneId: userId }, { playerTwoId: userId }],
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: {
        playerOne: { select: { id: true, username: true, level: true } },
        playerTwo: { select: { id: true, username: true, level: true } },
      },
    })
  }

  private async applyMatchReward(userId: string, won: boolean) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
    })
    const gained = won ? WIN_XP : LOSS_XP
    const progress = applyXp(user.level, user.xp, gained)

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        level: progress.level,
        xp: progress.xp,
        wins: won ? { increment: 1 } : undefined,
        losses: won ? undefined : { increment: 1 },
      },
      select: {
        id: true,
        username: true,
        level: true,
        xp: true,
        wins: true,
        losses: true,
        campaignCleared: true,
      },
    })

    return {
      ...updated,
      xpGained: gained,
      leveledUp: progress.leveledUp,
      won,
    }
  }
}
