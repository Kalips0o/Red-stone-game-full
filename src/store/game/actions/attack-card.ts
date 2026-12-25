import type { IGameStore } from '../game.types'
import { canBeAttacked, healHero, hitCard, replaceCard } from './combat'
import { useDamageStore } from './damage.store'
import { useSoundStore } from './hero-attack'

export const attackCardAction = (
  state: IGameStore,
  attackerId: string,
  targetId: string,
): IGameStore => {
  const attackerSide = state.currentTurn
  const targetSide = attackerSide === 'player' ? 'opponent' : 'player'
  const attacker = state[attackerSide].deck.find((card) => card.id === attackerId)
  const target = state[targetSide].deck.find((card) => card.id === targetId)

  if (!attacker?.isCanAttack || !target || !canBeAttacked(target, state[targetSide].deck)) {
    return state
  }

  const strike = hitCard(target, attacker.attack, attacker.ability === 'venom')
  const reply = hitCard(attacker, target.attack, target.ability === 'venom')
  const { addDamage, addHeal } = useDamageStore.getState()
  addDamage(target.id, strike.dealt)
  addDamage(attacker.id, reply.dealt)
  useSoundStore.getState().playCardAttack()

  const sides = {
    [attackerSide]: {
      ...state[attackerSide],
      // A creature that has already fought cannot be taken back for a mana refund.
      deck: replaceCard(state[attackerSide].deck, { ...reply.card, isCanAttack: false, isPlayedThisTurn: false }),
    },
    [targetSide]: { ...state[targetSide], deck: replaceCard(state[targetSide].deck, strike.card) },
  }

  for (const [side, card, dealt] of [
    [attackerSide, attacker, strike.dealt],
    [targetSide, target, reply.dealt],
  ] as const) {
    if (card.ability !== 'lifesteal' || dealt === 0) continue
    const { hero, healed } = healHero(sides[side], dealt)
    sides[side] = hero
    addHeal(side, healed)
  }

  return { ...state, ...sides }
}
