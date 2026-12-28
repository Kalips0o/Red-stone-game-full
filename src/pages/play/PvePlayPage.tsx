import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, type MatchReward } from '@/api/client'
import { Button } from '@/components/ui/button/Button'
import { getArena } from '@/constants/game/arena.constants'
import { CAMPAIGN_STAGES, getCampaignStage, getOpponentAvatar, RESULT_PORTRAIT_MS } from '@/constants/game/campaign.constants'
import { Loader } from '@/components/ui/loader/Loader'
import { localizeStage } from '@/i18n/campaign.i18n'
import { useI18n } from '@/i18n/use-i18n'
import { GameBoard } from '@/pages/home/board/GameBoard'
import { useAuthStore } from '@/store/auth/auth.store'
import { useGameStore } from '@/store/game/game.store'
import { useMatchModeStore } from '@/store/match-mode.store'
import { useNotificationStore } from '@/store/notiffication/notification.store'
import { usePauseStore } from '@/store/pause.store'
import { RewardSummary } from './RewardSummary'
import '../auth/auth.scss'
import './duel-result.scss'

export function PvePlayPage() {
  const navigate = useNavigate()
  const { stageId } = useParams()
  const parsedStageId = stageId ? Number(stageId) : undefined
  const { language, t } = useI18n()
  const stage = localizeStage(getCampaignStage(parsedStageId), language)
  const arena = getArena(stage.atmosphere, language)
  const { user, applyReward } = useAuthStore()
  const mode = useMatchModeStore((state) => state.mode)
  const { isGameStarted, isGameOver, player, opponent, startGame, stageId: activeStageId } = useGameStore()
  const setMode = useMatchModeStore((state) => state.setMode)
  const submission = useRef<symbol>()
  const [attempt, setAttempt] = useState(0)
  const [reward, setReward] = useState<MatchReward | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [admitted, setAdmitted] = useState<string>()
  const hideNotice = useNotificationStore((state) => state.hide)
  const showNotice = useNotificationStore((state) => state.show)
  const resume = usePauseStore((state) => state.resume)

  useEffect(() => {
    resume()
  }, [resume])
  const userId = user?.id
  const accessKey = `${userId ?? 'guest'}:${stageId ?? ''}`
  const boardReady = admitted === accessKey && mode === 'pve' && isGameStarted && activeStageId === stage.id
  const playerDead = player.health <= 0
  const opponentDead = opponent.health <= 0
  const isDraw = playerDead && opponentDead
  const won = !playerDead && opponentDead
  const unlockedNext = Boolean(won && parsedStageId && (reward?.unlockedStage ?? 0) > parsedStageId)

  useEffect(() => {
    let active = true
    setMode('pve')

    const ensureAccess = async () => {
      if (stageId && parsedStageId !== stage.id) {
        navigate('/campaign', { replace: true })
        return
      }
      if (parsedStageId) {
        try {
          const progress = userId ? await api.myCampaign() : await api.campaign()
          if (!active) return
          const stageProgress = progress.stages?.find((item) => item.id === parsedStageId)
          if (!stageProgress?.unlocked) {
            navigate('/campaign', { replace: true })
            return
          }
        } catch {
          if (!active) return
          if (!userId && parsedStageId !== 1) {
            navigate('/campaign', { replace: true })
            return
          }
        }
      }

      const currentMatch = useGameStore.getState()
      if (!currentMatch.isGameStarted || currentMatch.stageId !== stage.id) {
        startGame(parsedStageId)
      }
      setAdmitted(accessKey)
    }

    void ensureAccess()
    return () => { active = false }
  }, [accessKey, navigate, parsedStageId, setMode, stage.id, stageId, startGame, userId])

  useEffect(() => {
    if (!boardReady || !isGameOver) {
      setShowResult(false)
      return
    }

    hideNotice()
    showNotice(isDraw ? t('draw') : won ? t('victory') : t('defeat'), isDraw ? 'draw' : won ? 'win' : 'lose')
    const timer = window.setTimeout(() => {
      setShowResult(true)
    }, RESULT_PORTRAIT_MS + 1400)

    return () => window.clearTimeout(timer)
  }, [boardReady, hideNotice, isDraw, isGameOver, showNotice, t, won])

  useEffect(() => {
    if (!boardReady || !isGameOver || submission.current) {
      return
    }

    const requestId = Symbol()
    submission.current = requestId
    if (!userId) {
      return
    }

    api.recordPve(won, parsedStageId)
      .then(({ reward }) => {
        applyReward(reward)
        if (submission.current === requestId) setReward(reward)
      })
      .catch(() => undefined)
  }, [applyReward, boardReady, isGameOver, parsedStageId, userId, won])

  const retry = (id?: number) => {
    submission.current = undefined
    setAttempt((value) => value + 1)
    hideNotice()
    setReward(null)
    setShowResult(false)
    startGame(id)
  }

  const hasNextStage = unlockedNext && parsedStageId !== undefined && parsedStageId < CAMPAIGN_STAGES.length

  if (!boardReady) {
    return <div className="queue-screen" aria-busy="true"><Loader /></div>
  }

  return (
    <>
      <GameBoard key={`${stage.id}:${attempt}`} />
      {showResult && (
        <div className="queue-screen duel-result">
          <section className="queue-card duel-result__card" aria-labelledby="duel-result-title">
            <p className="auth-kicker">{arena.name}</p>
            <h2 id="duel-result-title">{t(isDraw ? 'draw' : won ? 'victory' : 'defeat')}</h2>
            <img src={getOpponentAvatar(stage.id, false, opponentDead ? 'lose' : 'win')} alt="" />
            <strong>{stage.opponentName}</strong>
            <small>{t('enemyResult', { mood: t(opponentDead ? 'portraitLose' : 'portraitWin') })}</small>
            {reward && <RewardSummary reward={reward} isStageUnlocked={unlockedNext} />}
            {won && !userId && (
              <>
                <p>{t('guestWinHint')}</p>
                <Button onClick={() => navigate('/register')}>{t('register')}</Button>
              </>
            )}
            {hasNextStage && (
              <Button
                onClick={() => {
                  retry(parsedStageId + 1)
                  navigate(`/play/${parsedStageId + 1}`)
                }}
              >
                {t('nextStage')}
              </Button>
            )}
            <Button
              variant={hasNextStage || (won && !userId) ? 'secondary' : undefined}
              onClick={() => retry(parsedStageId)}
            >
              {t('playAgain')}
            </Button>
            <Button variant="secondary" onClick={() => navigate(parsedStageId ? '/campaign' : '/lobby')}>
              {parsedStageId ? t('backToCampaign') : t('backToLobby')}
            </Button>
          </section>
        </div>
      )}
    </>
  )
}
