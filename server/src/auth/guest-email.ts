export const GUEST_EMAIL_DOMAIN = '@guest.redstone.invalid'

export function isGuestEmail(email: string) {
  return email.toLowerCase().endsWith(GUEST_EMAIL_DOMAIN)
}
