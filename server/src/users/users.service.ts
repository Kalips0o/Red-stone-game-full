import { ConflictException, Injectable } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'

export const publicUserSelect = {
  id: true,
  email: true,
  username: true,
  level: true,
  xp: true,
  wins: true,
  losses: true,
  campaignCleared: true,
  shards: true,
  relics: true,
  equippedRelics: true,
  heroId: true,
  createdAt: true,
} as const

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } })
  }

  findByUsername(username: string) {
    return this.prisma.user.findUnique({ where: { username } })
  }

  findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: publicUserSelect,
    })
  }

  create(data: { email: string; username: string; passwordHash: string; heroId?: string | null }) {
    return this.prisma.user.create({
      data,
      select: publicUserSelect,
    })
  }

  setHero(userId: string, heroId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { heroId } as never,
      select: publicUserSelect,
    })
  }

  async setUsername(userId: string, raw: string) {
    const username = raw.trim()
    const taken = await this.findByUsername(username)
    if (taken && taken.id !== userId) {
      throw new ConflictException('Username is already taken')
    }

    try {
      return await this.prisma.user.update({
        where: { id: userId },
        data: { username },
        select: publicUserSelect,
      })
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Username is already taken')
      }
      throw error
    }
  }
}
