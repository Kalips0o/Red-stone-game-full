import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Notification } from '@/components/ui/notification/Notification'
import { RoomAmbience } from '@/components/RoomAmbience'
import SmallScreenWarning from '@/components/SmallScreenWarning'
import { AuthForm } from '@/pages/auth/AuthForm'
import { LobbyPage } from '@/pages/lobby/LobbyPage'
import { CampaignPage } from '@/pages/campaign/CampaignPage'
import { OnlinePlayPage } from '@/pages/play/OnlinePlayPage'
import { PvePlayPage } from '@/pages/play/PvePlayPage'
import { ProfilePage } from '@/pages/profile/ProfilePage'
import { ShopPage } from '@/pages/shop/ShopPage'
import { SettingsPage } from '@/pages/settings/SettingsPage'
import { RulesPage } from '@/pages/rules/RulesPage'
import { FriendsPage } from '@/pages/friends/FriendsPage'
import { InvitePage } from '@/pages/friends/InvitePage'
import { HeroSelectPage } from '@/pages/setup/HeroSelectPage'
import { NamePage } from '@/pages/setup/NamePage'
import { RequireSetup } from '@/pages/setup/RequireSetup'
import { WelcomePage } from '@/pages/setup/WelcomePage'
import { useAuthStore } from '@/store/auth/auth.store'
import { BackgroundMusic } from '@/components/BackgroundMusic'

function OnlineRoute() {
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const isGuestSeat = params.get('party') === 'friends' && params.get('seat') !== 'host'
  return (
    <RequireSetup requireHero={!isGuestSeat}>
      <OnlinePlayPage />
    </RequireSetup>
  )
}

function HallAmbience() {
  const location = useLocation()
  const isBattle = location.pathname.startsWith('/play') || location.pathname === '/online'
  if (isBattle || location.pathname === '/') {
    return null
  }
  return <RoomAmbience />
}

export function App() {
  const { pathname } = useLocation()
  const bootstrap = useAuthStore((state) => state.bootstrap)
  const isReady = useAuthStore((state) => state.isReady)
  const [isSmallScreen, setIsSmallScreen] = useState(false)

  useEffect(() => {
    bootstrap()
  }, [bootstrap])

  useEffect(() => {
    const checkScreenSize = () => {
      setIsSmallScreen(window.innerWidth < 768)
    }

    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    return () => window.removeEventListener('resize', checkScreenSize)
  }, [])

  if (isSmallScreen && (/^\/play(?:\/|$)/.test(pathname) || pathname === '/online')) {
    return <SmallScreenWarning />
  }

  if (!isReady) {
    return null
  }

  return (
    <>
      <Notification />
      <BackgroundMusic />
      <HallAmbience />
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/setup/name" element={<NamePage />} />
        <Route path="/setup/hero" element={<HeroSelectPage />} />
        <Route
          path="/lobby"
          element={
            <RequireSetup>
              <LobbyPage />
            </RequireSetup>
          }
        />
        <Route path="/login" element={<AuthForm mode="login" />} />
        <Route path="/register" element={<AuthForm mode="register" />} />
        <Route
          path="/profile"
          element={
            <RequireSetup>
              <ProfilePage />
            </RequireSetup>
          }
        />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/rules" element={<RulesPage />} />
        <Route
          path="/friends"
          element={
            <RequireSetup>
              <FriendsPage />
            </RequireSetup>
          }
        />
        <Route
          path="/invite"
          element={<InvitePage />}
        />
        <Route
          path="/shop"
          element={
            <RequireSetup>
              <ShopPage />
            </RequireSetup>
          }
        />
        <Route
          path="/campaign"
          element={
            <RequireSetup>
              <CampaignPage />
            </RequireSetup>
          }
        />
        <Route
          path="/play"
          element={
            <RequireSetup>
              <PvePlayPage />
            </RequireSetup>
          }
        />
        <Route
          path="/play/:stageId"
          element={
            <RequireSetup>
              <PvePlayPage />
            </RequireSetup>
          }
        />
        <Route path="/online" element={<OnlineRoute />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
