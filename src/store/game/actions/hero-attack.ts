import { create } from 'zustand'
import type { IGameStore } from '../game.types'
import { healHero, replaceCard, tauntsOf } from './combat'
import { useDamageStore } from './damage.store'
import { surviveWithBackup } from './relics'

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

export const attackHeroAction = (state: IGameStore, attackerId: string): IGameStore => {
  const attackerSide = state.currentTurn
  const targetSide = attackerSide === 'player' ? 'opponent' : 'player'
  const attacker = state[attackerSide].deck.find((card) => card.id === attackerId)
  const target = state[targetSide]

  if (!attacker?.isCanAttack || tauntsOf(target.deck).length > 0 || target.health <= 0) {
    return state
  }

  const { addDamage, addHeal } = useDamageStore.getState()
  addDamage(targetSide, attacker.attack)
  if (targetSide === 'opponent') {
    useSoundStore.getState().playOpponentScream()
  } else {
    useSoundStore.getState().playPlayerScream()
  }

  let attackerHero = {
    ...state[attackerSide],
    deck: replaceCard(state[attackerSide].deck, { ...attacker, isCanAttack: false, isPlayedThisTurn: false }),
  }
  if (attacker.ability === 'lifesteal') {
    const { hero, healed } = healHero(attackerHero, attacker.attack)
    attackerHero = hero
    addHeal(attackerSide, healed)
  }

  const health = Math.max(0, target.health - attacker.attack)
  return surviveWithBackup({
    ...state,
    [attackerSide]: attackerHero,
    [targetSide]: { ...target, health },
    isGameOver: state.isGameOver || health <= 0,
  })
}
