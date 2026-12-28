import { useEffect, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Droplet, Flame, Heart, Lock, Swords } from 'lucide-react'
import { api, firstClearShards, type CampaignProgress } from '@/api/client'
import { Shards } from '@/components/relics/Shards'
import { Heading } from '@/components/ui/heading/Heading'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { getArena } from '@/constants/game/arena.constants'
import { CAMPAIGN_STAGES, TRAINING_STAGE, getCampaignStage, getOpponentAvatar } from '@/constants/game/campaign.constants'
import { getBossRage } from '@/constants/game/rage.constants'
import { localizeStage } from '@/i18n/campaign.i18n'
import { useI18n } from '@/i18n/use-i18n'
import { useAuthStore } from '@/store/auth/auth.store'
import { useGameStore } from '@/store/game/game.store'
import { useMatchModeStore } from '@/store/match-mode.store'
import './campaign.scss'

const ROOMS = [...CAMPAIGN_STAGES, TRAINING_STAGE]

export function CampaignPage() {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const startGame = useGameStore((state) => state.startGame)
  const isGameStarted = useGameStore((state) => state.isGameStarted)
  const isGameOver = useGameStore((state) => state.isGameOver)
  const activeStageId = useGameStore((state) => state.stageId)
  const setMode = useMatchModeStore((state) => state.setMode)
  const [progress, setProgress] = useState<CampaignProgress | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const { language, t } = useI18n()

  useEffect(() => {
    let active = true
    setProgress(null)
    const load = user ? api.myCampaign() : api.campaign()
    load.then((result) => {
      if (active) setProgress(result)
    }).catch(() => undefined)
    return () => { active = false }
  }, [user])

  const cleared = progress?.campaignCleared ?? user?.campaignCleared ?? 0
  const roomProgress = (id: number) => progress?.stages?.find((item) => item.id === id)
  const isCleared = (id: number) => id !== 0 && (roomProgress(id)?.cleared ?? id <= cleared)
  const isUnlocked = (id: number) => id === 0 || (roomProgress(id)?.unlocked ?? id <= cleared + 1)
  const selected = localizeStage(getCampaignStage(selectedId ?? (isGameStarted && !isGameOver && activeStageId
    ? activeStageId
    : Math.min(cleared + 1, CAMPAIGN_STAGES.length))), language)
  const arena = getArena(selected.atmosphere, language)
  const rage = getBossRage(selected.id, language)
  const canResume = isGameStarted && !isGameOver && activeStageId === selected.id
  const isAvailable = isUnlocked(selected.id)

  const startStage = () => {
    if (!isAvailable) return
    setMode('pve')
    if (!canResume) startGame(selected.id)
    navigate(selected.id ? `/play/${selected.id}` : '/play')
  }

  return (
    <main className="duel-atlas">
      <div className="duel-atlas__layout">
        <header className="duel-atlas__header">
          <div>
            <p className="auth-kicker">{t('lobbyKicker')}</p>
            <Heading>{t('challengerJournal')}</Heading>
          </div>
          <LanguageSwitcher />
        </header>
        <p className="duel-atlas__progress">
          {user
            ? t('campaignProgress', { cleared, total: CAMPAIGN_STAGES.length })
            : t('campaignGuest')}
        </p>
        <div className="duel-atlas__grid">
          <div className="duel-atlas__rooms" role="group" aria-label={t('campaign')}>
            {ROOMS.map((stage) => {
              const details = localizeStage(stage, language)
              const room = getArena(details.atmosphere, language)
              const unlocked = isUnlocked(stage.id)
              const completed = isCleared(stage.id)
              const Status = completed ? Check : unlocked ? ArrowRight : Lock
              return (
                <button
                  type="button"
                  key={stage.id}
                  aria-pressed={stage.id === selected.id}
                  aria-controls="duel-atlas-entry"
                  style={{ '--arena': room.accent } as CSSProperties}
                  onClick={() => setSelectedId(stage.id)}
                >
                  <img src={details.avatarUrl} alt="" />
                  <span><strong>{stage.id ? `${stage.id}. ` : ''}{room.name}</strong><small>{details.title}</small></span>
                  <Status size={15} role="img" aria-label={t(completed ? 'cleared' : unlocked ? 'available' : 'locked')} />
                </button>
              )
            })}
          </div>
          <section
            id="duel-atlas-entry"
            className="duel-atlas__entry"
            aria-labelledby="duel-atlas-name"
            style={{ '--arena': arena.accent, '--board': `url("${selected.boardBackground}")` } as CSSProperties}
          >
            <div className="duel-atlas__scene">
              <span><arena.Icon size={15} aria-hidden="true" /> {selected.id ? t('chapter', { number: selected.id }) : t('training')} · {arena.name}</span>
              <img src={getOpponentAvatar(selected.id, false, 'idle')} alt="" />
            </div>
            <div className="duel-atlas__copy">
              <div className="duel-atlas__identity">
                <div>
                  <p>{selected.title} · {selected.role}</p>
                  <h2 id="duel-atlas-name">{selected.opponentName}</h2>
                </div>
                <div className="duel-atlas__stats">
                  <span><Heart size={16} aria-hidden="true" /><span className="sr-only">{t('health')}: </span>{selected.opponentHealth}</span>
                  <span><Droplet size={16} aria-hidden="true" /><span className="sr-only">{t('mana')}: </span>{selected.opponentMaxMana}</span>
                </div>
              </div>
              <blockquote>«{arena.quote}»</blockquote>
              <p>{selected.description}</p>
              {rage && (
                <p className="duel-atlas__rage">
                  <Flame size={17} aria-hidden="true" />
                  <span><strong>{t('rageAtlas')}: {rage.name}.</strong> {rage.effect}</span>
                </p>
              )}
              {selected.id > 0 && !isCleared(selected.id) && (
                <p className="duel-atlas__bounty">
                  <Shards amount={`+${firstClearShards(selected.id)}`} />
                  {t('firstClearBounty')}
                </p>
              )}
              <button className="duel-atlas__launch" type="button" onClick={startStage} disabled={!isAvailable}>
                {isAvailable ? <Swords size={18} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />}
                {isAvailable ? t(canResume ? 'continueMatch' : 'startDuel') : t('locked')}
              </button>
            </div>
          </section>
        </div>
        <button type="button" className="duel-atlas__back" onClick={() => navigate('/lobby')}>
          <ArrowLeft size={17} aria-hidden="true" /> {t('toLobby')}
        </button>
      </div>
    </main>
  )
}
