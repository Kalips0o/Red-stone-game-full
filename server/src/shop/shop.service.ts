import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { publicUserSelect } from '../users/users.service'
import { RELICS, relicSlots, type RelicId } from './relics'

@Injectable()
export class ShopService {
  constructor(private readonly prisma: PrismaService) {}

  async buy(userId: string, relicId: RelicId) {
    const { price, level } = RELICS[relicId]

    // The conditions sit in the update itself, so a double click cannot pay twice.
    const { count } = await this.prisma.user.updateMany({
      where: {
        id: userId,
        level: { gte: level },
        shards: { gte: price },
        NOT: { relics: { has: relicId } },
      },
      data: { shards: { decrement: price }, relics: { push: relicId } },
    })
    if (count === 0) {
      throw new BadRequestException('This relic cannot be bought now')
    }

    return this.getUser(userId)
  }

  async equip(userId: string, relicIds: RelicId[]) {
    const user = await this.getUser(userId)
    if (relicIds.length > relicSlots(user.level)) {
      throw new ForbiddenException('Not enough relic slots')
    }
    if (relicIds.some((id) => !user.relics.includes(id))) {
      throw new ForbiddenException('You do not own this relic')
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { equippedRelics: relicIds },
      select: publicUserSelect,
    })
  }

  private getUser(userId: string) {
    return this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: publicUserSelect })
  }
}
