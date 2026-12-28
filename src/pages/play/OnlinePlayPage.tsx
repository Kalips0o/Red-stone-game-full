import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button/Button'
import { Heading } from '@/components/ui/heading/Heading'
import { RESULT_PORTRAIT_MS } from '@/constants/game/campaign.constants'
import { getHeroAvatar } from '@/constants/game/characters.constants'
import { useI18n } from '@/i18n/use-i18n'
import { GameBoard } from '@/pages/home/board/GameBoard'
import { useAuthStore } from '@/store/auth/auth.store'
import { useFriendStore } from '@/store/friend/friend.store'
import { useGuestStore } from '@/store/guest/guest.store'
import { useHeroStore } from '@/store/hero/hero.store'
import { useMatchModeStore } from '@/store/match-mode.store'
import { useNotificationStore } from '@/store/notiffication/notification.store'
import { useOnlineStore } from '@/store/online/online.store'
import { usePauseStore } from '@/store/pause.store'
import { parseRoomCode } from '../friends/room-code'
import { RewardSummary } from './RewardSummary'
import '../auth/auth.scss'
import './duel-result.scss'

export function OnlinePlayPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const isFriendsParty = params.get('party') === 'friends'
  const isHost = params.get('seat') === 'host'
  const roomCode = parseRoomCode(params.get('room') ?? '')
  const routeKey = `${isFriendsParty ? 'friends' : 'arena'}:${roomCode}`
  const heroId = useHeroStore((state) => state.heroId)
  const friendId = useFriendStore((state) => state.friendId)
  const fighterId = isFriendsParty && !isHost ? friendId : heroId
  const guestName = useGuestStore((state) => state.guestName)
  const { user, applyReward, ensureGuest } = useAuthStore()
  const setMode = useMatchModeStore((state) => state.setMode)
  const {
    connect,
    joinQueue,
    enterRoom,
    leaveQueue,
    queueStatus,
    view,
    error,
    roomError,
    reward,
    isGameOver,
  } = useOnlineStore()
  const [showResult, setShowResult] = useState(false)
  const [showInviteFallback, setShowInviteFallback] = useState(false)
  const hideNotice = useNotificationStore((state) => state.hide)
  const showNotice = useNotificationStore((state) => state.show)
  const resume = usePauseStore((state) => state.resume)
  const { t } = useI18n()
  const userId = user?.id
  const liveMatchId = useRef<string | null>(null)
  const routeKeyRef = useRef<string | null>(null)
  const exitPath = isFriendsParty && isHost ? '/friends' : '/lobby'
  if (view && !isGameOver) {
    liveMatchId.current = view.matchId
  }
  const isThisVisit = Boolean(view && (!isGameOver || liveMatchId.current === view.matchId))

  useEffect(() => {
    resume()
  }, [resume])

  useLayoutEffect(() => {
    if (routeKeyRef.current === routeKey) {
      return
    }
    routeKeyRef.current = routeKey
    liveMatchId.current = null
    const state = useOnlineStore.getState()
    if (state.view && !state.isGameOver) {
      liveMatchId.current = state.view.matchId
      return
    }
    if (state.view || state.isGameOver) {
      hideNotice()
      state.clearMatch()
    }
  }, [hideNotice, routeKey])

  const isDraw = Boolean(view?.isGameOver && !view.winnerId)
  const playerWon = Boolean(!isDraw && (reward?.won ?? (view && view.winnerId === view.you.userId)))

  const takeSeat = useCallback(() => {
    if (isFriendsParty) {
      enterRoom(roomCode, fighterId)
    } else {
      joinQueue(fighterId)
    }
  }, [enterRoom, fighterId, isFriendsParty, joinQueue, roomCode])

  const leaveTable = () => {
    hideNotice()
    leaveQueue()
    navigate(exitPath)
  }

  useEffect(() => {
    setMode('online')
    if (!userId) {
      if (guestName) {
        void ensureGuest(guestName).catch((err: unknown) => {
          useOnlineStore.setState({
            error: err instanceof Error ? err.message : 'Request failed',
          })
        })
        return undefined
      }
      navigate('/setup/name', {
        state: { from: isFriendsParty ? `/invite?room=${roomCode}` : '/online' },
      })
      return undefined
    }
    if (isFriendsParty && !roomCode) {
      navigate('/friends', { replace: true })
      return undefined
    }
    if (isFriendsParty && !isHost && !friendId) {
      navigate(`/invite?room=${roomCode}`, { replace: true })
      return undefined
    }
    if ((!isFriendsParty || isHost) && !heroId) {
      navigate('/setup/hero', { state: { from: '/online' } })
      return undefined
    }
    connect()
    takeSeat()
    return () => {
      const state = useOnlineStore.getState()
      if (!state.view) state.leaveQueue()
    }
  }, [
    connect,
    ensureGuest,
    friendId,
    guestName,
    heroId,
    isFriendsParty,
    isHost,
    navigate,
    roomCode,
    setMode,
    takeSeat,
    userId,
  ])

  useEffect(() => {
    if (reward) {
      applyReward(reward)
    }
  }, [applyReward, reward])

  useEffect(() => {
    if (isFriendsParty || isThisVisit || queueStatus !== 'waiting') {
      setShowInviteFallback(false)
      return undefined
    }
    const timer = window.setTimeout(() => setShowInviteFallback(true), 12000)
    return () => window.clearTimeout(timer)
  }, [isFriendsParty, isThisVisit, queueStatus])

  useEffect(() => {
    if (!isThisVisit || !isGameOver) {
      setShowResult(false)
      return undefined
    }

    hideNotice()
    showNotice(isDraw ? t('draw') : playerWon ? t('victory') : t('defeat'), isDraw ? 'draw' : playerWon ? 'win' : 'lose')
    const timer = window.setTimeout(() => {
      setShowResult(true)
    }, RESULT_PORTRAIT_MS + 1400)

    return () => window.clearTimeout(timer)
  }, [hideNotice, isDraw, isGameOver, isThisVisit, playerWon, showNotice, t])

  const playAgain = () => {
    hideNotice()
    setShowResult(false)
    liveMatchId.current = null
    takeSeat()
  }

  const waitingText = () => {
    if (roomError) return t(roomError === 'full' ? 'tableFull' : 'tableMissing')
    if (queueStatus !== 'waiting') return t('connecting')
    return t(isFriendsParty ? 'friendWaitingAtTable' : 'searching')
  }

  if (!isThisVisit) {
    return (
      <div className="queue-screen">
        <div className="queue-card">
          <Heading>{t(isFriendsParty ? 'friends' : 'online')}</Heading>
          <p className="lobby-meta" role="status">{waitingText()}</p>
          {isFriendsParty && !roomError && (
            <p className="lobby-meta">{t('tableCode')}: <strong>{roomCode}</strong></p>
          )}
          {!isFriendsParty && queueStatus === 'waiting' && (
            <p className="lobby-meta">{t('searchingHint')}</p>
          )}
          {!isFriendsParty && showInviteFallback && (
            <>
              <p className="lobby-meta">{t('queueInviteHint')}</p>
              <Button variant="secondary" onClick={() => navigate('/friends')}>
                {t('queueInviteFriend')}
              </Button>
            </>
          )}
          {error && <p className="queue-error">{error}</p>}
          <Button variant="secondary" onClick={leaveTable}>
            {t(roomError ? 'back' : 'cancel')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <>
      <GameBoard />
      {showResult && view && (
        <div className="queue-screen duel-result">
          <section className="queue-card duel-result__card" aria-labelledby="duel-result-title">
            <h2 id="duel-result-title">{t(isDraw ? 'draw' : playerWon ? 'victory' : 'defeat')}</h2>
            <img
              src={getHeroAvatar(view.opponent.heroId, playerWon ? 'lose' : 'win')}
              alt=""
            />
            <strong>{view.opponent.username}</strong>
            {reward && <RewardSummary reward={reward} />}
            <Button onClick={playAgain}>{t(isFriendsParty ? 'rematch' : 'nextOpponent')}</Button>
            {isFriendsParty && <small>{t('rematchHint')}</small>}
            <Button
              variant="secondary"
              onClick={() =>
                navigate(isFriendsParty && !isHost ? `/invite?room=${roomCode}` : '/setup/hero', {
                  state: { from: `${window.location.pathname}${window.location.search}` },
                })
              }
            >
              {t('changeHero')}
            </Button>
            <Button variant="secondary" onClick={() => { hideNotice(); leaveQueue(); navigate('/lobby') }}>
              {t('backToLobby')}
            </Button>
          </section>
        </div>
      )}
    </>
  )
}
