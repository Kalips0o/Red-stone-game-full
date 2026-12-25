import { useAuthStore } from '@/store/auth/auth.store'
import { useGuestStore } from '@/store/guest/guest.store'
import { useHeroStore } from '@/store/hero/hero.store'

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
