const GUEST_EMAIL_DOMAIN = '@guest.redstone.invalid'

export function isGuestAccount(email?: string | null) {
  return Boolean(email?.toLowerCase().endsWith(GUEST_EMAIL_DOMAIN))
}
