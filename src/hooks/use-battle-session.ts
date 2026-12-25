import { useGameStore } from '@/store/game/game.store'
import { useMatchModeStore } from '@/store/match-mode.store'
import { useOnlineStore } from '@/store/online/online.store'
import { usePauseStore } from '@/store/pause.store'
import { useNotificationStore } from '@/store/notiffication/notification.store'

export function useBattleSession() {
  const mode = useMatchModeStore((state) => state.mode)
  const isGameStarted = useGameStore((state) => state.isGameStarted)
  const isGameOver = useGameStore((state) => state.isGameOver)
  const onlineView = useOnlineStore((state) => state.view)
  const onlineGameOver = useOnlineStore((state) => state.isGameOver)
  const pveInProgress = mode === 'pve' && isGameStarted && !isGameOver
  const onlineInProgress = Boolean(onlineView && !onlineGameOver)

  return {
    pveInProgress,
    onlineInProgress,
    battleInProgress: pveInProgress || onlineInProgress,
  }
}

export function abandonBattle() {
  const mode = useMatchModeStore.getState().mode
  if (mode === 'online') {
    useOnlineStore.getState().surrender()
  } else {
    useGameStore.getState().abandonGame()
  }
  useNotificationStore.getState().hide()
  usePauseStore.getState().resume()
}
