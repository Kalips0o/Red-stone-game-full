import { create } from 'zustand'
import { endTurnAction } from './actions/end-turn'
import { playCardAction } from './actions/play-card'
import { type IGameStore} from './game.types'
import { attackCardAction } from './actions/attack-card'
import { attackHeroAction } from './actions/hero-attack'
import { applyHeroPower } from './actions/hero-power'
import { applyRelic } from './actions/relics'
import { returnCardAction } from './actions/return-card'
import { initialGameData } from './actions/initial-data'
import { startGameAction } from './actions/start-game/start-game'
import { randomOpponentPlay } from './actions/opponent-core-game/random-opponent-play'
import { TURN_NOTICE_TOTAL_MS } from '@/constants/game/notification.constants'
import { canRedrawOpeningHand, redrawOpeningHand } from './actions/opening-hand'
import { isBattlePaused } from '@/store/pause.store'
import { waitUnpaused } from '@/utils/pausable-time'

interface PveGameStore extends IGameStore {
    openingHandRedrawn: boolean
    mulligan: () => void
    abandonGame: () => void
}

let matchVersion = 0

const canAct = (state: IGameStore) => state.currentTurn === 'player' && !state.isGameOver
    && state.player.health > 0 && state.opponent.health > 0 && !isBattlePaused()

const useGameStore = create<PveGameStore>((set) => ({
    ...initialGameData,
    
    isGameStarted: false,
    openingHandRedrawn: false,

    startGame: (stageId?: number) => {
        matchVersion += 1
        set({ ...startGameAction(stageId), openingHandRedrawn: false })
    },

    abandonGame: () => {
        matchVersion += 1
        set({
            ...initialGameData,
            isGameStarted: false,
            isGameOver: false,
            openingHandRedrawn: false,
        })
    },

    mulligan: () => set((state) => canRedrawOpeningHand(state, state.openingHandRedrawn)
        ? { player: redrawOpeningHand(state.player), openingHandRedrawn: true }
        : state),

    endTurn: () => {
        set(state => {
            if (state.isGameOver || state.player.health <= 0 || state.opponent.health <= 0) {
                return { ...state, isGameOver: true };
            }
            if (state.currentTurn !== 'player' || isBattlePaused()) return state;
            
            const updatedState = { ...state, ...endTurnAction(state) };
            
            if (!updatedState.isGameOver) {
                const version = matchVersion;
                const isCurrent = () => version === matchVersion;
                void (async () => {
                    await waitUnpaused(TURN_NOTICE_TOTAL_MS);
                    if (!isCurrent()) return;
                    set(state => ({
                        ...state,
                        isPlayerTurnNotified: false
                    }));

                    const finalState = await randomOpponentPlay(updatedState as IGameStore, isCurrent);
                    if (!finalState || !isCurrent()) return;

                    set(() => finalState);
                    if (!finalState.isGameOver) {
                        await waitUnpaused(600);
                        if (isCurrent()) {
                            set(state => ({ ...state, ...endTurnAction(finalState) }));
                        }
                    }
                })();
            }
            
            return updatedState;
        });
    },

    playCard: (cardId: string) => {
        set((state) => {
            if (!canAct(state)) {
                return state;
            }
            return playCardAction(state, cardId);
        });
    },

    returnCard: (cardId: string) => {
        set((state) => {
            if (!canAct(state)) {
                return state;
            }
            return returnCardAction(state, cardId);
        });
    },

    attackCard: (attackerId: string, targetId: string) => {
        set((state) => {
            if (!canAct(state)) {
                return state;
            }
            return attackCardAction(state, attackerId, targetId);
        });
    },

    attackHero: (attackerId: string) => {
        set((state) => {
            if (!canAct(state)) {
                return state;
            }
            return attackHeroAction(state, attackerId);
        });
    },

    useHeroPower: () => {
        set((state) => {
            if (!canAct(state)) {
                return state;
            }
            return applyHeroPower(state);
        });
    },

    useRelic: (relicId) => {
        set((state) => (canAct(state) ? applyRelic(state, relicId) : state));
    },

    isGameOver: false,
}));

export { useGameStore };
