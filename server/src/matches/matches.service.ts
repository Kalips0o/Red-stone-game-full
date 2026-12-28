import { Injectable } from '@nestjs/common'
import { MatchMode, MatchStatus } from '@prisma/client'
import { CampaignService } from '../campaign/campaign.service'
import { MAX_CAMPAIGN_STAGE } from '../campaign/campaign.stages'
import { PrismaService } from '../prisma/prisma.service'
import {
  applyXp,
  duelShards,
  firstClearShards,
  LOSS_XP,
  NEW_FRIEND_SHARDS,
  WIN_XP,
} from '../progression/progression'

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

  async finishMatch(matchId: string, winnerId: string | null, isFriendly = false) {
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
    const bonus =
      isFriendly && (await this.isFirstDuel(match.playerOneId, match.playerTwoId))
        ? NEW_FRIEND_SHARDS
        : 0

    const rewards = []
    for (const playerId of playerIds) {
      const won = winnerId === playerId
      const shards = duelShards(isFriendly ? 'friendly' : 'arena', won) + bonus
      rewards.push(await this.applyMatchReward(playerId, won, shards))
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

    const clearedStage = won ? stageId : undefined
    const isFirstClear =
      clearedStage !== undefined &&
      (await this.campaignService.markCleared(userId, clearedStage))
    const shards =
      duelShards(stageId ? 'campaign' : 'training', won) +
      (isFirstClear ? firstClearShards(clearedStage) : 0)
    const reward = await this.applyMatchReward(userId, won, shards)

    return {
      match,
      reward: {
        ...reward,
        isFirstClear,
        unlockedStage: clearedStage
          ? Math.min(reward.campaignCleared + 1, MAX_CAMPAIGN_STAGE)
          : undefined,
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

  private async isFirstDuel(playerOneId: string, playerTwoId: string | null) {
    if (!playerTwoId) return false
    const duels = await this.prisma.match.count({
      where: {
        status: MatchStatus.FINISHED,
        OR: [
          { playerOneId, playerTwoId },
          { playerOneId: playerTwoId, playerTwoId: playerOneId },
        ],
      },
    })
    return duels === 1
  }

  private async applyMatchReward(userId: string, won: boolean, shards: number) {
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
        shards: { increment: shards },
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
        shards: true,
      },
    })

    return {
      ...updated,
      xpGained: gained,
      shardsGained: shards,
      leveledUp: progress.leveledUp,
      won,
    }
  }
}
