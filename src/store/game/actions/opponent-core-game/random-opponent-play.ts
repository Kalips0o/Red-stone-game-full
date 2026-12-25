import { EnumTypeCard } from "@/card.types";
import type { AiDifficulty } from "@/constants/game/campaign.constants";
import type { IGameCard, IGameStore } from "../../game.types";
import { attackCardAction } from "../attack-card";
import { applyBossRage, shouldRage } from "../boss-rage";
import { boardOf, tauntsOf } from "../combat";
import { attackHeroAction } from "../hero-attack";
import random from "lodash/random";
import { playCardAction } from "../play-card";
import { useSelectAttacker } from "../select-attacker";
import { useAttackedCardStore } from '../attacked-card';
import { useGameStore } from "../../game.store";
import { applyOpponentPower } from "../hero-power";
import { waitUnpaused } from "@/utils/pausable-time";

const PACE = {
    rageBanner: 3000,
    rageEffect: 1100,
    playCard: 650,
    beforePower: 500,
    afterPower: 900,
    aim: 850,
    strike: 1350,
    betweenAttacks: 350,
} as const;

const choosePlayableCards = (state: IGameStore, difficulty: AiDifficulty) => {
    const playableCards = state.opponent.deck.filter(
        card => !card.isOnBoard && card.isOnHand && card.mana <= state.opponent.mana
    );

    if (difficulty === 'easy') {
        return [...playableCards].sort(() => Math.random() - 0.5).slice(0, Math.max(1, Math.ceil(playableCards.length / 2)));
    }

    if (difficulty === 'expert') {
        return [...playableCards].sort((a, b) => {
            const aTaunt = a.type === EnumTypeCard.taunt ? 1 : 0;
            const bTaunt = b.type === EnumTypeCard.taunt ? 1 : 0;
            if (state.opponent.health <= 12 && aTaunt !== bTaunt) {
                return bTaunt - aTaunt;
            }
            return b.mana - a.mana || b.attack - a.attack;
        });
    }

    return [...playableCards].sort((a, b) => b.mana - a.mana);
};

const canKill = (attacker: IGameCard, target: IGameCard) =>
    !target.hasWard && (attacker.ability === 'venom' || attacker.attack >= target.health);

const chooseAttackTarget = (
    state: IGameStore,
    attacker: IGameCard,
    difficulty: AiDifficulty,
) => {
    const playerBoard = boardOf(state.player.deck);
    const taunts = tauntsOf(state.player.deck);
    const remainingFaceDamage = boardOf(state.opponent.deck)
        .filter(card => card.isCanAttack)
        .reduce((sum, card) => sum + card.attack, 0);

    if (taunts.length > 0) {
        const killableTaunt = taunts.find(card => canKill(attacker, card));
        return { type: 'card' as const, target: killableTaunt ?? taunts[0] };
    }

    if (playerBoard.length === 0) {
        return { type: 'hero' as const };
    }

    if (difficulty === 'easy') {
        if (random(10) > 6) {
            return { type: 'card' as const, target: playerBoard[0] };
        }
        return { type: 'hero' as const };
    }

    if (difficulty === 'normal') {
        if (random(10) > 5) {
            return { type: 'card' as const, target: playerBoard[0] };
        }
        return { type: 'hero' as const };
    }

    if (remainingFaceDamage >= state.player.health) {
        return { type: 'hero' as const };
    }

    const killable = playerBoard
        .filter(card => canKill(attacker, card))
        .sort((a, b) => b.attack - a.attack || a.health - b.health);

    if (killable[0]) {
        return { type: 'card' as const, target: killable[0] };
    }

    if (difficulty === 'expert') {
        const threat = [...playerBoard].sort((a, b) => b.attack - a.attack)[0];
        if (threat && threat.attack >= 4) {
            return { type: 'card' as const, target: threat };
        }
    }

    return { type: 'hero' as const };
};

export const randomOpponentPlay = async (state: IGameStore, isCurrent: () => boolean) => {
    let currentState: IGameStore = { ...state };
    const difficulty = currentState.aiDifficulty;

    /** Shows the new state and waits; false means the match was abandoned meanwhile. */
    const commit = async (next: IGameStore, ms: number) => {
        currentState = next;
        useGameStore.setState(currentState);
        await waitUnpaused(ms);
        return isCurrent();
    };

    if (shouldRage(currentState)) {
        if (!await commit({ ...currentState, rage: 'roaring' }, PACE.rageBanner)) return;
        if (!await commit(applyBossRage(currentState), PACE.rageEffect)) return;
    }

    for (const card of choosePlayableCards(currentState, difficulty)) {
        const next = playCardAction(currentState, card.id);
        if (next !== currentState && !await commit(next, PACE.playCard)) return;
    }

    await waitUnpaused(PACE.beforePower);
    if (!isCurrent()) return;

    const afterPower = applyOpponentPower(currentState);
    if (afterPower !== currentState) {
        if (!await commit(afterPower, PACE.afterPower)) return;
        if (currentState.isGameOver) return currentState;
    }

    const attackerIds = boardOf(currentState.opponent.deck)
        .filter(card => card.isCanAttack)
        .map(card => card.id);

    for (const attackerId of attackerIds) {
        const attacker = currentState.opponent.deck.find(card => card.id === attackerId);
        if (!attacker) continue;

        useSelectAttacker.getState().setCardAttackerId(attackerId);
        await waitUnpaused(PACE.aim);
        if (!isCurrent()) return;

        const decision = chooseAttackTarget(currentState, attacker, difficulty);
        if (decision.type === 'card') {
            useAttackedCardStore.getState().setAttackedCardId(decision.target.id);
        }
        const next = decision.type === 'card'
            ? attackCardAction(currentState, attackerId, decision.target.id)
            : attackHeroAction(currentState, attackerId);

        const isAlive = await commit(next, next.isGameOver ? 0 : PACE.strike);
        if (!isAlive) return;

        useSelectAttacker.getState().setCardAttackerId(null);
        useAttackedCardStore.getState().setAttackedCardId(null);
        if (currentState.isGameOver) break;

        await waitUnpaused(PACE.betweenAttacks);
        if (!isCurrent()) return;
    }

    return {
        ...currentState,
        opponent: { ...currentState.opponent, mana: 0 },
    };
};
