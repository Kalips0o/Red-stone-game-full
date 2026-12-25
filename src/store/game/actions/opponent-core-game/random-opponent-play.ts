import { EnumTypeCard } from "@/card.types";
import type { AiDifficulty } from "@/constants/game/campaign.constants";
import type { IGameCard, IGameStore } from "../../game.types";
import { attackCardAction } from "../attack-card";
import { attackHeroAction } from "../hero-attack";
import random from "lodash/random";
import { playCardAction } from "../play-card";
import { useSelectAttacker } from "../select-attacker";
import { useAttackedCardStore } from '../attacked-card';
import { useSoundStore } from "../hero-attack";
import { useGameStore } from "../../game.store";
import { applyOpponentPower } from "../hero-power";
import { waitUnpaused } from "@/utils/pausable-time";

const delay = (ms: number) => waitUnpaused(ms);

const boardCards = (deck: IGameCard[]) => deck.filter(card => card.isOnBoard);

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

const chooseAttackTarget = (
    state: IGameStore,
    attacker: IGameCard,
    difficulty: AiDifficulty,
) => {
    const playerBoard = boardCards(state.player.deck);
    const taunts = playerBoard.filter(card => card.type === EnumTypeCard.taunt);
    const remainingFaceDamage = boardCards(state.opponent.deck)
        .filter(card => card.isCanAttack)
        .reduce((sum, card) => sum + card.attack, 0);

    if (taunts.length > 0) {
        const killableTaunt = taunts.find(card => attacker.attack >= card.health);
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
        .filter(card => attacker.attack >= card.health)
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

    let mana = currentState.opponent.mana;
    const playableCards = choosePlayableCards(currentState, difficulty);

    for (const card of playableCards) {
        if (mana >= card.mana) {
            const playResult = playCardAction(currentState, card.id);

            if (playResult.opponent) {
                currentState = {
                    ...currentState,
                    player: playResult.player || currentState.player,
                    opponent: playResult.opponent
                };
                mana = currentState.opponent.mana;
                useSoundStore.getState().playCardOnTable();
                useGameStore.setState(currentState);
                await delay(750);
                if (!isCurrent()) return;
            }
        }
    }

    await delay(1100);
    if (!isCurrent()) return;

    if (currentState.opponent.mana >= 2 && !currentState.opponentPowerUsed && currentState.player.health > 0) {
        currentState = applyOpponentPower(currentState);
        useGameStore.setState(currentState);
        await delay(900);
        if (!isCurrent()) return;
        if (currentState.player.health <= 0) {
            currentState.isGameOver = true;
            return currentState;
        }
    }

    const attackingCards = currentState.opponent.deck.filter(
        card => card.isOnBoard && !card.isPlayedThisTurn && card.isCanAttack
    );

    for (const card of attackingCards) {
        useSelectAttacker.getState().setCardAttackerId(card.id);
        await delay(1500);
        if (!isCurrent()) return;

        const decision = chooseAttackTarget(currentState, card, difficulty);
        let attackResult;
        if (decision.type === 'card') {
            attackResult = attackCardAction(currentState, card.id, decision.target.id);
            useAttackedCardStore.getState().setAttackedCardId(decision.target.id);
        } else {
            attackResult = attackHeroAction(currentState, card.id);
        }

        if (attackResult) {
            currentState = {
                ...currentState,
                player: attackResult.player || currentState.player,
                opponent: attackResult.opponent || currentState.opponent
            };
            useGameStore.setState(currentState);

            if (currentState.player.health <= 0) {
                currentState.isGameOver = true;
                break;
            }
        }

        await delay(3000);
        if (!isCurrent()) return;

        useSelectAttacker.getState().setCardAttackerId(null);
        useAttackedCardStore.getState().setAttackedCardId(null);

        await delay(1000);
        if (!isCurrent()) return;
    }

    return {
        ...currentState,
        opponent: {
            ...currentState.opponent,
            mana: 0
        },
        currentTurn: currentState.currentTurn,
        isGameOver: currentState.isGameOver,
        isGameStarted: currentState.isGameStarted,
        turn: currentState.turn,
        isPlayerTurnNotified: currentState.isPlayerTurnNotified
    };
};
