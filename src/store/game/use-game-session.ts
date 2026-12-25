import { useMatchModeStore } from '@/store/match-mode.store'
import { useOnlineStore } from '@/store/online/online.store'
import { useGameStore } from './game.store'

export function useGameSession() {
  const mode = useMatchModeStore((state) => state.mode)
  const pve = useGameStore()
  const online = useOnlineStore()
  return mode === 'online' ? online : pve
}
