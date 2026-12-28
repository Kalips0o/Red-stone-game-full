import { randomBytes, randomUUID } from 'node:crypto'
import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcryptjs'
import { UsersService } from '../users/users.service'
import type { JwtPayload } from './auth.types'
import { LoginDto } from './dto/login.dto'
import { RegisterDto } from './dto/register.dto'
import { GUEST_EMAIL_DOMAIN, isGuestEmail } from './guest-email'

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim()
    const username = dto.username.trim()

    const [existingEmail, existingUsername] = await Promise.all([
      this.usersService.findByEmail(email),
      this.usersService.findByUsername(username),
    ])

    if (existingEmail) {
      throw new ConflictException('Email is already registered')
    }

    if (existingUsername) {
      throw new ConflictException('Username is already taken')
    }

    const passwordHash = await bcrypt.hash(dto.password, 10)
    const user = await this.usersService.create({
      email,
      username,
      passwordHash,
      heroId: dto.heroId,
    })

    return {
      user,
      token: await this.signToken(user.id, user.username),
    }
  }

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim()
    const user = await this.usersService.findByEmail(email)

    if (!user) {
      throw new UnauthorizedException('Invalid email or password')
    }

    const isValid = await bcrypt.compare(dto.password, user.passwordHash)
    if (!isValid) {
      throw new UnauthorizedException('Invalid email or password')
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        level: user.level,
        xp: user.xp,
        wins: user.wins,
        losses: user.losses,
        campaignCleared: user.campaignCleared,
        shards: user.shards,
        relics: user.relics,
        equippedRelics: user.equippedRelics,
        heroId: (user as { heroId?: string | null }).heroId ?? null,
        createdAt: user.createdAt,
      },
      token: await this.signToken(user.id, user.username),
    }
  }

  async guest(username: string, existingToken?: string, heroId?: string) {
    if (existingToken) {
      try {
        const payload = await this.jwtService.verifyAsync<JwtPayload>(existingToken)
        const user = await this.usersService.findById(payload.sub)
        if (user) {
          return { user, token: existingToken }
        }
      } catch {
        // Expired cookie: open a fresh guest seat.
      }
    }

    const passwordHash = await bcrypt.hash(randomUUID(), 8)
    for (const candidate of this.guestUsernames(username)) {
      try {
        const user = await this.usersService.create({
          email: `guest.${randomUUID()}${GUEST_EMAIL_DOMAIN}`,
          username: candidate,
          passwordHash,
          heroId,
        })
        return {
          user,
          token: await this.signToken(user.id, user.username),
        }
      } catch {
        // Username collision: try the next candidate.
      }
    }

    throw new ConflictException('Could not create a guest seat')
  }

  async changeEmail(userId: string, email: string, password: string) {
    const user = await this.requireAccount(userId)
    if (isGuestEmail(user.email)) {
      throw new BadRequestException('Guest must claim an account first')
    }
    await this.requirePassword(user.passwordHash, password)
    if (isGuestEmail(email)) {
      throw new BadRequestException('Use a real email')
    }
    return this.usersService.setEmail(user.id, email)
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.requireAccount(userId)
    if (isGuestEmail(user.email)) {
      throw new BadRequestException('Guest must claim an account first')
    }
    await this.requirePassword(user.passwordHash, currentPassword)
    const passwordHash = await bcrypt.hash(newPassword, 10)
    return this.usersService.setPasswordHash(user.id, passwordHash)
  }

  async claimAccount(userId: string, email: string, password: string) {
    const user = await this.requireAccount(userId)
    if (!isGuestEmail(user.email)) {
      throw new BadRequestException('Account already has an email')
    }
    if (isGuestEmail(email)) {
      throw new BadRequestException('Use a real email')
    }
    const passwordHash = await bcrypt.hash(password, 10)
    return this.usersService.claimAccount(user.id, email, passwordHash)
  }

  signToken(userId: string, username: string) {
    return this.jwtService.signAsync({ sub: userId, username })
  }

  private async requireAccount(userId: string) {
    const user = await this.usersService.findSecretById(userId)
    if (!user) {
      throw new UnauthorizedException()
    }
    return user
  }

  private async requirePassword(passwordHash: string, password: string) {
    const isValid = await bcrypt.compare(password, passwordHash)
    if (!isValid) {
      throw new UnauthorizedException('Invalid password')
    }
  }

  private guestUsernames(raw: string) {
    const base = raw.trim().slice(0, 20)
    return [
      base,
      `${base.slice(0, 15)}-${randomBytes(2).toString('hex')}`.slice(0, 20),
      `${base.slice(0, 12)}-${randomBytes(4).toString('hex')}`.slice(0, 20),
    ]
  }
}
