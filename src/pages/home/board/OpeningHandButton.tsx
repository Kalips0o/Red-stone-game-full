import { RefreshCw } from 'lucide-react'
import { useI18n } from '@/i18n/use-i18n'
import { canRedrawOpeningHand } from '@/store/game/actions/opening-hand'
import { useGameStore } from '@/store/game/game.store'

export function OpeningHandButton() {
  const { t } = useI18n()
  const available = useGameStore((state) => canRedrawOpeningHand(state, state.openingHandRedrawn))
  const redrawn = useGameStore((state) => state.openingHandRedrawn && state.turn === 1 && state.currentTurn === 'player' && !state.isGameOver)
  const mulligan = useGameStore((state) => state.mulligan)
  if (!available && !redrawn) return null

  return (
    <button
      type="button"
      className="board-redraw"
      title={t('redrawHint')}
      disabled={!available}
      onClick={mulligan}
    >
      <RefreshCw size={15} aria-hidden="true" />
      {t(redrawn ? 'redrawUsed' : 'redrawHand')}
    </button>
  )
}
