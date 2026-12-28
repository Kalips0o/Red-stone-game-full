import { createPortal } from 'react-dom'
import { Button } from '@/components/ui/button/Button'
import { Heading } from '@/components/ui/heading/Heading'
import { useI18n } from '@/i18n/use-i18n'
import './leave-battle.scss'

interface Props {
  onConfirm: () => void
  onCancel: () => void
}

export function LeaveBattleDialog({ onConfirm, onCancel }: Props) {
  const { t } = useI18n()

  return createPortal(
    <div className="leave-battle" role="dialog" aria-modal="true" aria-labelledby="leave-battle-title">
      <div className="leave-battle__card">
        <div id="leave-battle-title">
          <Heading>{t('leaveBattleTitle')}</Heading>
        </div>
        <p>{t('leaveBattleText')}</p>
        <div className="leave-battle__actions">
          <Button onClick={onConfirm}>{t('leaveBattleConfirm')}</Button>
          <Button variant="secondary" onClick={onCancel}>{t('leaveBattleCancel')}</Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
