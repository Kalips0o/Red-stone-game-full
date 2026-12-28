import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useOnboarding } from './use-onboarding'

export function RequireSetup({
  children,
  requireHero = true,
}: {
  children: ReactNode
  requireHero?: boolean
}) {
  const location = useLocation()
  const from = location.pathname + location.search
  const { needsName, needsHero } = useOnboarding()

  if (needsName) {
    return <Navigate to="/setup/name" replace state={{ from }} />
  }

  if (requireHero && needsHero) {
    return <Navigate to="/setup/hero" replace state={{ from }} />
  }

  return children
}
