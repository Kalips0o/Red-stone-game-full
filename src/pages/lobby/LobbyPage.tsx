import { useEffect, useState, type CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, Check, Hammer, Home, LogOut, ScrollText, Settings, Store, Swords, UsersRound } from 'lucide-react'
import { firstClearShards, xpToNextLevel } from '@/api/client'
import { RelicGem } from '@/components/relics/RelicGem'
import { Shards } from '@/components/relics/Shards'
import { Button } from '@/components/ui/button/Button'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { LeaveBattleDialog } from '@/components/ui/leave-battle/LeaveBattleDialog'
import { getArena } from '@/constants/game/arena.constants'
import { CAMPAIGN_STAGES, getCampaignStage } from '@/constants/game/campaign.constants'
import { getCharacter, getHeroAvatar } from '@/constants/game/characters.constants'
import { RELIC_SLOT_LEVELS, relicSlots, relicText, toRelics } from '@/constants/game/relics.constants'
import { abandonBattle, useBattleSession } from '@/hooks/use-battle-session'
import { localizeStage } from '@/i18n/campaign.i18n'
import { localizeHero } from '@/i18n/heroes.i18n'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'
import { useGameStore } from '@/store/game/game.store'
import { useDisplayName } from '@/store/guest/use-display-name'
import { useHeroStore } from '@/store/hero/hero.store'
import { useMatchModeStore } from '@/store/match-mode.store'
import './lobby.scss'

type SetupPath = '/setup/hero' | '/setup/name'

export function LobbyPage() {
  const navigate = useNavigate()
  const { user, logout, bootstrap } = useAuthStore()
  const heroId = useHeroStore((state) => state.heroId)
  const displayName = useDisplayName()
  const startGame = useGameStore((state) => state.startGame)
  const activeStageId = useGameStore((state) => state.stageId)
  const setMode = useMatchModeStore((state) => state.setMode)
  const { pveInProgress, onlineInProgress, battleInProgress } = useBattleSession()
  const { language, t } = useI18n()
  const [leaveTarget, setLeaveTarget] = useState<SetupPath | null>(null)

  const hero = localizeHero(getCharacter(heroId), language)
  const cleared = user?.campaignCleared ?? 0
  const isCampaignDone = cleared >= CAMPAIGN_STAGES.length
  const nextId = pveInProgress ? activeStageId : Math.min(cleared + 1, CAMPAIGN_STAGES.length)
  const stage = localizeStage(getCampaignStage(nextId), language)
  const arena = getArena(stage.atmosphere, language)
  const level = user?.level ?? 1
  const xpNeed = xpToNextLevel(level)
  const equipped = toRelics(user?.equippedRelics)
  const slots = user ? relicSlots(level) : 0

  useEffect(() => {
    bootstrap()
  }, [bootstrap])

  const playTraining = () => {
    setMode('pve')
    startGame()
    navigate('/play')
  }

  const playOnline = () => {
    if (!user) {
      navigate('/login', { state: { from: '/online' } })
      return
    }
    setMode('online')
    navigate('/online')
  }

  const fight = () => {
    if (onlineInProgress) {
      setMode('online')
      navigate('/online')
      return
    }
    setMode('pve')
    navigate(nextId ? `/play/${nextId}` : '/play')
  }

  const requestLeave = (target: SetupPath) => {
    if (battleInProgress) {
      setLeaveTarget(target)
      return
    }
    navigate(target)
  }

  const tiles = [
    { id: 'online', Icon: Swords, title: t('online'), hint: t(user ? 'onlineHint' : 'onlineNeedLogin'), onClick: playOnline },
    { id: 'friends', Icon: UsersRound, title: t('friends'), hint: t('friendsHint'), onClick: () => navigate('/friends') },
    { id: 'shop', Icon: Store, title: t('shopTitle'), hint: t('shopHint'), onClick: () => navigate('/shop') },
    { id: 'training', Icon: Hammer, title: t('training'), hint: t('trainingHint'), onClick: playTraining },
  ]

  return (
    <div className="hall">
      <header className="hall-top">
        <span className="hall-logo">RED STONE</span>
        <nav className="hall-tools" aria-label={t('menu')}>
          {user && (
            <Link to="/shop" className="hall-shards">
              <Shards amount={user.shards} />
            </Link>
          )}
          <LanguageSwitcher />
          <Link to="/rules" className="hall-tool" title={t('rules')} aria-label={t('rules')}><BookOpen size={18} /></Link>
          <Link to="/settings" className="hall-tool" title={t('settings')} aria-label={t('settings')}><Settings size={18} /></Link>
          {user && (
            <Link to="/profile" className="hall-tool" title={t('history')} aria-label={t('history')}><ScrollText size={18} /></Link>
          )}
          <Link to="/" className="hall-tool" title={t('toHome')} aria-label={t('toHome')}><Home size={18} /></Link>
          {user ? (
            <button type="button" className="hall-tool" title={t('logout')} aria-label={t('logout')} onClick={() => logout()}>
              <LogOut size={18} />
            </button>
          ) : (
            <Link to="/login" className="hall-login">{t('login')}</Link>
          )}
        </nav>
      </header>

      <main className="hall-stage">
        <aside className="hall-hero" style={{ '--hero': hero.accent } as CSSProperties}>
          <div
            className="hall-portrait"
            style={{ '--xp': user ? Math.min(1, user.xp / xpNeed) : 0 } as CSSProperties}
          >
            <img src={getHeroAvatar(hero.id)} alt={hero.name} />
            {user && <span className="hall-level" title={t('level', { level })}>{level}</span>}
          </div>
          <h1>{displayName}</h1>
          <p>{hero.name} · {hero.title}</p>
          {user ? (
            <small>{t('xpLine', { xp: user.xp, need: xpNeed, wins: user.wins, losses: user.losses })}</small>
          ) : (
            <small>{t('guestNeedLogin')}</small>
          )}
          <div className="hall-links">
            <button type="button" onClick={() => requestLeave('/setup/hero')}>{t('changeHero')}</button>
            {!user && <button type="button" onClick={() => requestLeave('/setup/name')}>{t('changeName')}</button>}
          </div>
          <Link to="/shop" className="hall-relics" aria-label={t('relicSlots')}>
            {RELIC_SLOT_LEVELS.map((required, index) => {
              const relic = equipped[index]
              const isLocked = index >= slots
              return (
                <span key={required}>
                  <RelicGem relic={relic} isLocked={isLocked} />
                  <small>{relic ? relicText(relic, language).name : t(isLocked ? 'level' : 'slotFree', { level: required })}</small>
                </span>
              )
            })}
          </Link>
        </aside>

        <section
          className="hall-campaign"
          aria-labelledby="hall-campaign-name"
          style={{ '--arena': arena.accent, '--board': `url("${stage.boardBackground}")` } as CSSProperties}
        >
          <div className="hall-campaign__copy">
            <p className="hall-campaign__place">
              {nextId ? t('chapter', { number: nextId }) : t('training')} · {arena.name}
            </p>
            <h2 id="hall-campaign-name">{stage.opponentName}</h2>
            <blockquote>«{arena.quote}»</blockquote>
            {isCampaignDone && !battleInProgress && <p>{t('campaignDone')}</p>}
            {!isCampaignDone && nextId > cleared && user && (
              <p className="hall-campaign__bounty">
                <Shards amount={`+${firstClearShards(nextId)}`} />
                {t('firstClearBounty')}
              </p>
            )}
            <div className="hall-campaign__actions">
              <Button onClick={fight}>{t(battleInProgress ? 'continueMatch' : 'startDuel')}</Button>
              <Button variant="secondary" onClick={() => navigate('/campaign')}>{t('challengerJournal')}</Button>
            </div>
            <ol className="hall-path" aria-label={t('campaignProgress', { cleared, total: CAMPAIGN_STAGES.length })}>
              {CAMPAIGN_STAGES.map(({ id }) => (
                <li key={id} className={id <= cleared ? 'is-cleared' : id === nextId ? 'is-next' : undefined}>
                  {id <= cleared ? <Check size={13} strokeWidth={3.5} aria-hidden="true" /> : <span>{id}</span>}
                </li>
              ))}
            </ol>
          </div>
          <img className="hall-campaign__boss" src={stage.avatarUrl} alt="" />
        </section>

        <div className="hall-tiles">
          {tiles.map(({ id, Icon, title, hint, onClick }) => (
            <button key={id} type="button" className={`hall-tile hall-tile--${id}`} onClick={onClick}>
              <Icon size={24} aria-hidden="true" />
              <strong>{title}</strong>
              <span>{hint}</span>
            </button>
          ))}
        </div>
      </main>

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
