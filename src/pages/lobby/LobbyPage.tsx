import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BookOpen, Hammer, Swords, UsersRound } from 'lucide-react'
import { xpToNextLevel } from '@/api/client'
import { Button } from '@/components/ui/button/Button'
import { LeaveBattleDialog } from '@/components/ui/leave-battle/LeaveBattleDialog'
import { abandonBattle } from '@/hooks/use-battle-session'
import { Heading } from '@/components/ui/heading/Heading'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { getCharacter, getHeroAvatar } from '@/constants/game/characters.constants'
import { localizeHero } from '@/i18n/heroes.i18n'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'
import { useGameStore } from '@/store/game/game.store'
import { useGuestStore } from '@/store/guest/guest.store'
import { useHeroStore } from '@/store/hero/hero.store'
import { useMatchModeStore } from '@/store/match-mode.store'
import { useOnlineStore } from '@/store/online/online.store'
import { useDisplayName } from '@/store/guest/use-display-name'
import '../auth/auth.scss'
import './lobby.scss'

export function LobbyPage() {
  const navigate = useNavigate()
  const { user, logout, bootstrap } = useAuthStore()
  const guestName = useGuestStore((state) => state.guestName)
  const heroId = useHeroStore((state) => state.heroId)
  const displayName = useDisplayName()
  const startGame = useGameStore((state) => state.startGame)
  const isGameStarted = useGameStore((state) => state.isGameStarted)
  const isGameOver = useGameStore((state) => state.isGameOver)
  const stageId = useGameStore((state) => state.stageId)
  const setMode = useMatchModeStore((state) => state.setMode)
  const mode = useMatchModeStore((state) => state.mode)
  const onlineView = useOnlineStore((state) => state.view)
  const onlineGameOver = useOnlineStore((state) => state.isGameOver)
  const { language, t } = useI18n()
  const hero = localizeHero(getCharacter(heroId), language)

  useEffect(() => {
    bootstrap()
  }, [bootstrap])

  const playTraining = () => {
    setMode('pve')
    startGame()
    navigate('/play')
  }

  const openCampaign = () => {
    navigate('/campaign')
  }

  const playOnline = () => {
    if (!user) {
      navigate('/login')
      return
    }
    setMode('online')
    navigate('/online')
  }

  const pveInProgress = mode === 'pve' && isGameStarted && !isGameOver
  const onlineInProgress = Boolean(onlineView && !onlineGameOver)
  const battleInProgress = pveInProgress || onlineInProgress
  const [leaveTarget, setLeaveTarget] = useState<'/setup/hero' | '/setup/name' | null>(null)

  const requestLeave = (target: '/setup/hero' | '/setup/name') => {
    if (battleInProgress) {
      setLeaveTarget(target)
      return
    }
    navigate(target)
  }

  const continueMatch = () => {
    if (onlineInProgress) {
      setMode('online')
      navigate('/online')
      return
    }
    if (!pveInProgress) {
      return
    }
    setMode('pve')
    navigate(stageId ? `/play/${stageId}` : '/play')
  }

  return (
    <div className="lobby-screen">
      <div className="lobby-shell">
        <header className="lobby-header">
          <div>
            <p className="lobby-kicker">{t('lobbyKicker')}</p>
            <Heading>RED STONE</Heading>
          </div>
          <div className="welcome-hero">
            <img src={getHeroAvatar(hero.id)} alt={hero.name} />
            <div>
              <strong>{displayName}</strong>
              <span>
                {hero.name} · {hero.title}
              </span>
              <span>{hero.playstyle}</span>
            </div>
          </div>
        </header>

        <div className="lobby-lang">
          <LanguageSwitcher />
        </div>

        {user ? (
          <div className="lobby-progress">
            <p className="lobby-meta">
              {user.username} · {t('level', { level: user.level })}
            </p>
            <div className="xp-bar">
              <span style={{ width: `${Math.min(100, (user.xp / xpToNextLevel(user.level)) * 100)}%` }} />
            </div>
            <p className="lobby-meta">
              {t('xpLine', {
                xp: user.xp,
                need: xpToNextLevel(user.level),
                wins: user.wins,
                losses: user.losses,
              })}
            </p>
          </div>
        ) : (
          <p className="lobby-meta">
            {guestName ? t('guestProgress', { name: guestName }) : t('guestNeedLogin')}
          </p>
        )}

        {(pveInProgress || onlineInProgress) && (
          <Button onClick={continueMatch}>{t('continueMatch')}</Button>
        )}

        <div className="lobby-modes">
          <button type="button" className="lobby-mode lobby-mode--campaign" onClick={openCampaign}>
            <BookOpen size={24} aria-hidden="true" />
            <strong>{t('challengerJournal')}</strong>
            <span>{t('campaignHint')}</span>
            <ArrowRight className="lobby-mode__arrow" size={18} aria-hidden="true" />
          </button>
          <button type="button" className="lobby-mode lobby-mode--training" onClick={playTraining}>
            <Hammer size={24} aria-hidden="true" />
            <strong>{t('training')}</strong>
            <span>{t('trainingHint')}</span>
            <ArrowRight className="lobby-mode__arrow" size={18} aria-hidden="true" />
          </button>
          <button type="button" className="lobby-mode lobby-mode--online" onClick={playOnline}>
            <Swords size={24} aria-hidden="true" />
            <strong>{t('online')}</strong>
            <span>{user ? t('onlineHint') : t('onlineNeedLogin')}</span>
            <ArrowRight className="lobby-mode__arrow" size={18} aria-hidden="true" />
          </button>
          <button type="button" className="lobby-mode lobby-mode--friends" onClick={() => navigate('/friends')}>
            <UsersRound size={24} aria-hidden="true" />
            <strong>{t('friends')}</strong>
            <span>{t('friendsHint')}</span>
            <ArrowRight className="lobby-mode__arrow" size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="lobby-actions lobby-secondary">
          <Button variant="secondary" onClick={() => requestLeave('/setup/hero')}>
            {t('changeHero')}
          </Button>
          {!user && (
            <Button variant="secondary" onClick={() => requestLeave('/setup/name')}>
              {t('changeName')}
            </Button>
          )}
          <Button variant="secondary" onClick={() => navigate('/rules')}>
            {t('rules')}
          </Button>
          <Button variant="secondary" onClick={() => navigate('/settings')}>
            {t('settings')}
          </Button>
          {user ? (
            <>
              <Button variant="secondary" onClick={() => navigate('/profile')}>
                {t('profile')}
              </Button>
              <Button variant="gray" onClick={() => logout()}>
                {t('logout')}
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={() => navigate('/login')}>
                {t('login')}
              </Button>
              <Button variant="gray" onClick={() => navigate('/register')}>
                {t('register')}
              </Button>
            </>
          )}
          <Button variant="gray" onClick={() => navigate('/')}>
            {t('toHome')}
          </Button>
        </div>
        {user && (
          <p className="lobby-links">
            <Link to="/profile">{t('history')}</Link>
          </p>
        )}
      </div>
      {leaveTarget && (
        <LeaveBattleDialog
          onCancel={() => setLeaveTarget(null)}
          onConfirm={() => {
            abandonBattle()
            navigate(leaveTarget)
          }}
        />
      )}
    </div>
  )
}
