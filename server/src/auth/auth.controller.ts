import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common'
import type { Request, Response } from 'express'
import { UsersService } from '../users/users.service'
import { AuthService } from './auth.service'
import { CurrentUser } from './current-user.decorator'
import { GuestDto } from './dto/guest.dto'
import { SetHeroDto } from './dto/hero.dto'
import { ClaimAccountDto } from './dto/claim.dto'
import { SetEmailDto } from './dto/email.dto'
import { SetNameDto } from './dto/name.dto'
import { SetPasswordDto } from './dto/password.dto'
import { LoginDto } from './dto/login.dto'
import { RegisterDto } from './dto/register.dto'
import { JwtAuthGuard } from './jwt-auth.guard'
import type { JwtPayload } from './auth.types'
import { authCookieOptions } from './cookie-options'

const COOKIE_NAME = 'access_token'
const COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @Post('register')
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.register(dto)
    this.setAuthCookie(response, result.token)
    return { user: result.user }
  }

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.login(dto)
    this.setAuthCookie(response, result.token)
    return { user: result.user }
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) response: Response) {
    response.clearCookie(COOKIE_NAME, authCookieOptions())
    return { ok: true }
  }

  @Post('guest')
  async guest(
    @Body() dto: GuestDto,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const existingToken = request.cookies?.[COOKIE_NAME] as string | undefined
    const result = await this.authService.guest(dto.username, existingToken, dto.heroId)
    this.setAuthCookie(response, result.token)
    return { user: result.user }
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: JwtPayload) {
    return { user: await this.usersService.findById(user.sub) }
  }

  @Get('socket-token')
  @UseGuards(JwtAuthGuard)
  async socketToken(@CurrentUser() user: JwtPayload) {
    return { token: await this.authService.signToken(user.sub, user.username) }
  }

  @Put('hero')
  @UseGuards(JwtAuthGuard)
  async setHero(@CurrentUser() user: JwtPayload, @Body() dto: SetHeroDto) {
    return { user: await this.usersService.setHero(user.sub, dto.heroId) }
  }

  @Put('name')
  @UseGuards(JwtAuthGuard)
  async setName(
    @CurrentUser() user: JwtPayload,
    @Body() dto: SetNameDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const next = await this.usersService.setUsername(user.sub, dto.username)
    this.setAuthCookie(response, await this.authService.signToken(next.id, next.username))
    return { user: next }
  }

  @Put('email')
  @UseGuards(JwtAuthGuard)
  async setEmail(@CurrentUser() user: JwtPayload, @Body() dto: SetEmailDto) {
    return { user: await this.authService.changeEmail(user.sub, dto.email, dto.password) }
  }

  @Put('password')
  @UseGuards(JwtAuthGuard)
  async setPassword(@CurrentUser() user: JwtPayload, @Body() dto: SetPasswordDto) {
    return { user: await this.authService.changePassword(user.sub, dto.currentPassword, dto.newPassword) }
  }

  @Put('claim')
  @UseGuards(JwtAuthGuard)
  async claim(@CurrentUser() user: JwtPayload, @Body() dto: ClaimAccountDto) {
    return { user: await this.authService.claimAccount(user.sub, dto.email, dto.password) }
  }

  private setAuthCookie(response: Response, token: string) {
    response.cookie(COOKIE_NAME, token, {
      ...authCookieOptions(),
      maxAge: COOKIE_MAX_AGE_MS,
    })
  }
}
