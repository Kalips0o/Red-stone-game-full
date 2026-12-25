import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import type { Request } from 'express'
import { JwtPayload } from './auth.types'

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>()
    const token = this.extractToken(request)

    if (!token) {
      throw new UnauthorizedException('Authentication required')
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token)
      request.user = payload
      return true
    } catch {
      throw new UnauthorizedException('Invalid or expired session')
    }
  }

  private extractToken(request: Request) {
    const cookieToken = request.cookies?.access_token as string | undefined
    if (cookieToken) {
      return cookieToken
    }

    const header = request.headers.authorization
    if (header?.startsWith('Bearer ')) {
      return header.slice(7)
    }

    return null
  }
}
