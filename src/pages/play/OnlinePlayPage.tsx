import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button/Button'
import { Heading } from '@/components/ui/heading/Heading'
import { GameBoard } from '@/pages/home/board/GameBoard'
import { useAuthStore } from '@/store/auth/auth.store'
import { useMatchModeStore } from '@/store/match-mode.store'
import { RESULT_PORTRAIT_MS } from '@/constants/game/campaign.constants'
import { useNotificationStore } from '@/store/notiffication/notification.store'
import { usePauseStore } from '@/store/pause.store'
import { useOnlineStore } from '@/store/online/online.store'
import { useFriendStore } from '@/store/friend/friend.store'
import { useHeroStore } from '@/store/hero/hero.store'
import { useI18n } from '@/i18n/use-i18n'
import { useState } from 'react'
import '../auth/auth.scss'

export function OnlinePlayPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const isFriendsParty = new URLSearchParams(location.search).get('party') === 'friends'
  const friendId = useFriendStore((state) => state.friendId)
  const heroId = useHeroStore((state) => state.heroId)
  const { user, applyReward } = useAuthStore()
  const setMode = useMatchModeStore((state) => state.setMode)
  const {
    connect,
    joinQueue,
    leaveQueue,
    surrender,
    queueStatus,
    view,
    error,
    reward,
    isGameOver,
  } = useOnlineStore()
  const joinedRef = useRef(false)
  const [showResult, setShowResult] = useState(false)
  const hideNotice = useNotificationStore((state) => state.hide)
  const showNotice = useNotificationStore((state) => state.show)
  const resume = usePauseStore((state) => state.resume)

  useEffect(() => {
    resume()
  }, [resume])
  const isDraw = Boolean(view?.isGameOver && !view.winnerId)
  const playerWon = Boolean(!isDraw && (reward?.won ?? (view && view.winnerId === view.you.userId)))
  const { t } = useI18n()

  useEffect(() => {
    setMode('online')
    if (!user) {
      navigate('/login', { state: { from: isFriendsParty ? '/invite' : '/online' } })
      return
    }
    if (isFriendsParty && !friendId) {
      navigate('/invite')
      return
    }
    if (!isFriendsParty && !heroId) {
      navigate('/setup/hero', { state: { from: '/online' } })
      return
    }
    connect()
    if (!joinedRef.current) {
      joinedRef.current = true
      joinQueue(isFriendsParty ? friendId : heroId)
    }
  }, [connect, friendId, heroId, isFriendsParty, joinQueue, navigate, setMode, user])

  useEffect(() => {
    return () => {
      const state = useOnlineStore.getState()
      if (!state.view) {
        state.leaveQueue()
      }
    }
  }, [])

  useEffect(() => {
    if (reward) {
      applyReward(reward)
    }
  }, [applyReward, reward])

  useEffect(() => {
    if (!isGameOver) {
      setShowResult(false)
      return
    }

    hideNotice()
    showNotice(isDraw ? t('draw') : playerWon ? t('victory') : t('defeat'), isDraw ? 'draw' : playerWon ? 'win' : 'lose')
    const timer = window.setTimeout(() => {
      setShowResult(true)
    }, RESULT_PORTRAIT_MS + 1400)

    return () => window.clearTimeout(timer)
  }, [hideNotice, isDraw, isGameOver, playerWon, showNotice, t])

  if (!view) {
    return (
      <div className="queue-screen">
        <div className="queue-card">
          <p className="auth-kicker">{t('lobbyKicker')}</p>
          <Heading>{t('online')}</Heading>
          <p className="lobby-meta">
            {queueStatus === 'waiting' ? t('searching') : t('connecting')}
          </p>
          {error && <p className="queue-error">{error}</p>}
          <Button
            variant="secondary"
            onClick={() => {
              leaveQueue()
              navigate(isFriendsParty ? '/invite' : '/lobby')
            }}
          >
            {t('cancel')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <>
      <GameBoard />
      <button
        className="absolute top-4 left-4 z-20 text-yellow-300"
        onClick={() => surrender()}
      >
        {t('surrender')}
      </button>
      {showResult && (
        <div className="queue-screen" style={{ position: 'fixed', inset: 0, zIndex: 60 }}>
          <div className="queue-card">
            <Heading>
              {isDraw ? t('draw') : playerWon ? t('victory') : t('defeat')}
            </Heading>
            {reward && (
              <p className="lobby-meta">
                {t('xpReward', { xp: reward.xpGained })} · {t('level', { level: reward.level })}
                {reward.leveledUp ? ` · ${t('levelUp')}` : ''}
              </p>
            )}
            <Button onClick={() => navigate(isFriendsParty ? '/invite' : '/lobby')}>
              {isFriendsParty ? t('back') : t('backToLobby')}
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
