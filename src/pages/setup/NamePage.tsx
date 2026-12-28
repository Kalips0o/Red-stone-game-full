import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { GuestNameModal } from '@/pages/play/GuestNameModal'
import { useAuthStore } from '@/store/auth/auth.store'
import { useGuestStore } from '@/store/guest/guest.store'
import { useHeroStore } from '@/store/hero/hero.store'
import { getDestination } from './use-onboarding'

export function NamePage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const destination = getDestination(state?.from)
  const user = useAuthStore((state) => state.user)
  const { guestName, setGuestName } = useGuestStore()
  const heroId = useHeroStore((state) => state.heroId)

  useEffect(() => {
    if (user) {
      navigate(destination.startsWith('/invite') || heroId ? destination : '/setup/hero', {
        replace: true,
        state: { from: destination },
      })
    }
  }, [destination, heroId, navigate, user])

  if (user) {
    return null
  }

  return (
    <GuestNameModal
      initialName={guestName ?? ''}
      onSubmit={(name) => {
        setGuestName(name)
        navigate(destination.startsWith('/invite') || heroId ? destination : '/setup/hero', {
          state: { from: destination },
        })
      }}
      onCancel={() => navigate('/')}
    />
  )
}
