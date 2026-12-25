export interface JwtPayload {
  sub: string
  username: string
}

export interface AuthUser {
  id: string
  email: string
  username: string
  level: number
  xp: number
  wins: number
  losses: number
  createdAt: Date
}
