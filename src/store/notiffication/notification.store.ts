import { create } from "zustand"
import { TURN_NOTICE_MS } from "@/constants/game/notification.constants"
import { useGameStore } from "../game/game.store"
import { useSoundStore } from "../game/actions/hero-attack"
import { waitUnpaused } from "@/utils/pausable-time"

interface INotificationStore {
  message: string
  type: 'win' | 'lose' | 'draw' | 'info'
  show: (message: string, type?: 'win' | 'lose' | 'draw' | 'info') => void
  hide: () => void
}

let hideToken = 0

export const useNotificationStore = create<INotificationStore>((set, get) => ({
  message: '',
  type: 'info',
  show: (message, type = 'info') => {
    set({ message, type });
    if (message === 'player-turn' || message === 'Your turn') {
      useGameStore.setState({ isPlayerTurnNotified: true });
    }
    if (type === 'win') {
      useSoundStore.getState().playWin();
    } else if (type === 'lose') {
      useSoundStore.getState().playLose();
    }
    const hideDelay = type === 'win' || type === 'lose' || type === 'draw' ? 8000 : TURN_NOTICE_MS;
    const token = ++hideToken;
    void waitUnpaused(hideDelay).then(() => {
      if (token === hideToken && get().message === message) {
        set({ message: '', type: 'info' });
      }
    });
  },
  hide: () => {
    hideToken += 1;
    set({ message: '', type: 'info' });
  }
}))
