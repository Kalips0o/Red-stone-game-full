import { useAuthStore } from '@/store/auth/auth.store'
import { useGuestStore } from '@/store/guest/guest.store'
import { useHeroStore } from '@/store/hero/hero.store'

/** Where to go once the name and the hero are chosen. */
export function getDestination(from: unknown) {
  return typeof from === 'string' && /^\/(campaign|play(\/\d+)?|friends|shop|invite|online)(\?[\w=&-]*)?$/.test(from) ? from : '/lobby'
}

export function useOnboarding() {
  const user = useAuthStore((state) => state.user)
  const guestName = useGuestStore((state) => state.guestName)
  const heroId = useHeroStore((state) => state.heroId)

  const needsName = !user && !guestName
  const needsHero = !heroId

  return {
    user,
    guestName,
    heroId,
    needsName,
    needsHero,
    isReady: !needsName && !needsHero,
  }
}
