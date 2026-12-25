import type { IGameStore } from '../game.types'
import { getCardById } from './attack-card'
import { useDamageStore } from './damage.store'
import { EnumTypeCard } from '@/card.types'
import { create } from 'zustand'
import { useGameStore } from '../game.store'

interface ISoundStore {
  playPlayerScream: () => void;
  playOpponentScream: () => void;
  playCardDeal: () => void;
  playCardOnTable: () => void;
  playCardAttack: () => void;
  playWin: () => void;
  playLose: () => void;
}

export const useSoundStore = create<ISoundStore>(() => ({
  playPlayerScream: () => {},
  playOpponentScream: () => {},
  playCardDeal: () => {},
  playCardOnTable: () => {},
  playCardAttack: () => {},
  playWin: () => {},
  playLose: () => {},
}));

export const attackHeroAction = (state: IGameStore, attackerId: string
): Partial<IGameStore> => {

    const isAttackerPlayer = state.currentTurn === 'player';
	const opponent = isAttackerPlayer ? state.opponent : state.player;
	const attacker = getCardById(attackerId, isAttackerPlayer ? state.player.deck : state.opponent.deck);
	const opponentTaunt = opponent.deck.find(
		card => card.type === EnumTypeCard.taunt && card.isOnBoard
	);

	if (attacker && attacker.isCanAttack && !opponentTaunt && opponent.health > 0) {
		opponent.health = Math.max(0, opponent.health - attacker.attack);
		attacker.isCanAttack = false;

		useDamageStore
			.getState()
			.addDamage(isAttackerPlayer ? 'opponent' : 'player', attacker.attack);

		if (isAttackerPlayer) {
			useSoundStore.getState().playOpponentScream();
		} else {
			useSoundStore.getState().playPlayerScream();
		}

		if (opponent.health <= 0) {
			useGameStore.setState(state => ({
				...state,
				isGameOver: true,
			}));
		}
	}

	return {
		player: state.player,
		opponent: state.opponent,
	};
};
