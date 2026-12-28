import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcryptjs'
import { UsersService } from '../users/users.service'
import { LoginDto } from './dto/login.dto'
import { RegisterDto } from './dto/register.dto'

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
        createdAt: user.createdAt,
      },
      token: await this.signToken(user.id, user.username),
    }
  }

  private signToken(userId: string, username: string) {
    return this.jwtService.signAsync({ sub: userId, username })
  }
}
