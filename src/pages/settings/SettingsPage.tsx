import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button/Button'
import { Heading } from '@/components/ui/heading/Heading'
import { LeaveBattleDialog } from '@/components/ui/leave-battle/LeaveBattleDialog'
import { abandonBattle, useBattleSession } from '@/hooks/use-battle-session'
import { useI18n } from '@/i18n/use-i18n'
import { useGameStore } from '@/store/game/game.store'
import { usePauseStore } from '@/store/pause.store'
import { useSettingsStore, type GameLanguage } from '@/store/settings/settings.store'
import './settings.scss'

function SettingsSwitch({
  checked,
  label,
  hint,
  onChange,
}: {
  checked: boolean
  label: string
  hint: string
  onChange: (next: boolean) => void
}) {
  return (
    <div className="settings-row">
      <div className="settings-row-copy">
        <strong>{label}</strong>
        <span>{hint}</span>
      </div>
      <button
        type="button"
        className={`settings-switch${checked ? ' is-on' : ''}`}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
      >
        <span />
      </button>
    </div>
  )
}

export function SettingsPage() {
  const navigate = useNavigate()
  const language = useSettingsStore((state) => state.language)
  const setLanguage = useSettingsStore((state) => state.setLanguage)
  const soundEnabled = useSettingsStore((state) => state.soundEnabled)
  const musicEnabled = useSettingsStore((state) => state.musicEnabled)
  const setSoundEnabled = useSettingsStore((state) => state.setSoundEnabled)
  const setMusicEnabled = useSettingsStore((state) => state.setMusicEnabled)
  const { stageId } = useGameStore()
  const resume = usePauseStore((state) => state.resume)
  const pause = usePauseStore((state) => state.pause)
  const { onlineInProgress, battleInProgress } = useBattleSession()

  useEffect(() => {
    if (battleInProgress) {
      pause()
    }
  }, [battleInProgress, pause])
  const canReturnToGame = battleInProgress
  const [leaveTarget, setLeaveTarget] = useState<'/lobby' | '/setup/hero' | null>(null)
  const { t } = useI18n()

  const returnToGame = () => {
    resume()
    if (onlineInProgress) {
      navigate('/online')
      return
    }
    navigate(stageId ? `/play/${stageId}` : '/play')
  }

  const requestLeave = (target: '/lobby' | '/setup/hero') => {
    if (battleInProgress) {
      setLeaveTarget(target)
      return
    }
    navigate(target)
  }

  const pickLanguage = (next: GameLanguage) => {
    setLanguage(next)
  }

  return (
    <div className="settings-screen">
      <div className="settings-shell">
        <div className="settings-head">
          <p className="settings-kicker">{t('lobbyKicker')}</p>
          <Heading>{t('settings')}</Heading>
          <p className="settings-lead">{t('settingsHint')}</p>
        </div>

        <section className="settings-block">
          <h2>{t('language')}</h2>
          <div className="settings-lang" role="group" aria-label={t('language')}>
            <button
              type="button"
              className={language === 'ru' ? 'active' : ''}
              onClick={() => pickLanguage('ru')}
            >
              Русский
            </button>
            <button
              type="button"
              className={language === 'en' ? 'active' : ''}
              onClick={() => pickLanguage('en')}
            >
              English
            </button>
          </div>
        </section>

        <section className="settings-block">
          <h2>{t('settingsAudio')}</h2>
          <SettingsSwitch
            checked={soundEnabled}
            label={t('soundEffects')}
            hint={t('settingsSoundHint')}
            onChange={setSoundEnabled}
          />
          <SettingsSwitch
            checked={musicEnabled}
            label={t('music')}
            hint={t('settingsMusicHint')}
            onChange={setMusicEnabled}
          />
        </section>

        <div className="settings-actions">
          {canReturnToGame && (
            <Button onClick={returnToGame}>{t('backToGame')}</Button>
          )}
          <Button variant="secondary" onClick={() => navigate('/rules')}>
            {t('rules')}
          </Button>
          <Button variant="secondary" onClick={() => requestLeave('/setup/hero')}>
            {t('changeHero')}
          </Button>
          <Button variant="secondary" onClick={() => requestLeave('/lobby')}>
            {t('toLobby')}
          </Button>
        </div>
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
