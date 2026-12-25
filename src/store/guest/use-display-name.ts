import { useAuthStore } from '@/store/auth/auth.store'
import { useGuestStore } from './guest.store'

export function useDisplayName() {
  const username = useAuthStore((state) => state.user?.username)
  const guestName = useGuestStore((state) => state.guestName)
  return username || guestName || 'Гость'
}
