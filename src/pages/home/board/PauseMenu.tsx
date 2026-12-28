import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button/Button'
import { Heading } from '@/components/ui/heading/Heading'
import { LeaveBattleDialog } from '@/components/ui/leave-battle/LeaveBattleDialog'
import { abandonBattle, useBattleSession } from '@/hooks/use-battle-session'
import { useI18n } from '@/i18n/use-i18n'
import { useMatchModeStore } from '@/store/match-mode.store'
import { useOnlineStore } from '@/store/online/online.store'
import '../../auth/auth.scss'
import './PauseMenu.scss'

interface PauseMenuProps {
  onContinue: () => void
}

export function PauseMenu({ onContinue }: PauseMenuProps) {
  const navigate = useNavigate()
  const mode = useMatchModeStore((state) => state.mode)
  const surrender = useOnlineStore((state) => state.surrender)
  const { battleInProgress } = useBattleSession()
  const [confirmLeave, setConfirmLeave] = useState(false)
  const { t } = useI18n()

  const leaveToLobby = () => {
    if (battleInProgress) {
      setConfirmLeave(true)
      return
    }
    navigate('/lobby')
  }

  return (
    <div className="pause-menu">
      <div className="lobby-card">
        <p className="auth-kicker">RED STONE</p>
        <Heading>{t('menu')}</Heading>
        <p className="lobby-meta">{t('paused')}</p>
        <Button onClick={onContinue}>{t('resume')}</Button>
        <Button variant="secondary" onClick={() => navigate('/rules')}>
          {t('rules')}
        </Button>
        <Button variant="secondary" onClick={() => navigate('/settings')}>
          {t('settings')}
        </Button>
        {mode === 'online' && (
          <Button
            variant="gray"
            onClick={() => {
              if (battleInProgress) {
                setConfirmLeave(true)
                return
              }
              surrender()
              onContinue()
            }}
          >
            {t('surrender')}
          </Button>
        )}
        <Button variant="secondary" onClick={leaveToLobby}>
          {t('toLobby')}
        </Button>
      </div>
      {confirmLeave && (
        <LeaveBattleDialog
          onCancel={() => setConfirmLeave(false)}
          onConfirm={() => {
            abandonBattle()
            navigate('/lobby')
          }}
        />
      )}
    </div>
  )
}
