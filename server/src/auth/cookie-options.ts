type CookieSameSite = 'lax' | 'none' | 'strict'

export function authCookieOptions() {
  const production = process.env.NODE_ENV === 'production'
  const configured = process.env.COOKIE_SAMESITE
  const sameSite: CookieSameSite =
    configured === 'lax' || configured === 'none' || configured === 'strict'
      ? configured
      : production
        ? 'none'
        : 'lax'

  return {
    httpOnly: true,
    sameSite,
    secure: production || sameSite === 'none',
    path: '/',
    partitioned: sameSite === 'none',
  }
}
