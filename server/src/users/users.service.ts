import { Injectable } from '@nestjs/common'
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

  create(data: { email: string; username: string; passwordHash: string }) {
    return this.prisma.user.create({
      data,
      select: publicUserSelect,
    })
  }
}
