import type { IGameStore, IHero, TPlayer } from "../game.types";
import { drawCardsAction } from "./draw-cards";
import { earlyBuildMana } from "./relics";
import { useNotificationStore } from "@/store/notiffication/notification.store";

const beginTurn = (hero: IHero, turn: number, bonusMana = 0): IHero => {
  const deck = hero.deck.map((card) => ({
    ...card,
    isCanAttack: card.isOnBoard && !card.isFrozen,
    isPlayedThisTurn: false,
  }));

  return {
    ...hero,
    mana: Math.max(0, Math.min(turn, hero.maxMana) + bonusMana - (hero.manaDebt ?? 0)),
    manaDebt: 0,
    deck: drawCardsAction({ ...hero, deck }),
  };
};

const finishTurn = (hero: IHero): IHero => ({
  ...hero,
  deck: hero.deck.map((card) => ({
    ...card,
    isCanAttack: false,
    isPlayedThisTurn: false,
    isFrozen: false,
  })),
});

export const endTurnAction = (state: IGameStore): Partial<IGameStore> => {
  if (state.isGameOver || state.player.health <= 0 || state.opponent.health <= 0) {
    return {
      ...state,
      isGameOver: true,
    };
  }

  const newTurn: TPlayer = state.currentTurn === "player" ? "opponent" : "player";
  const isNewTurnPlayer = newTurn === "player";
  const turn = isNewTurnPlayer ? state.turn + 1 : state.turn;

  useNotificationStore.getState().show(isNewTurnPlayer ? 'player-turn' : 'opponent-turn');

  return {
    ...state,
    currentTurn: newTurn,
    player: isNewTurnPlayer
      ? beginTurn(state.player, turn, earlyBuildMana(state.relics, turn))
      : finishTurn(state.player),
    opponent: isNewTurnPlayer ? finishTurn(state.opponent) : beginTurn(state.opponent, turn),
    turn,
    heroPowerUsed: isNewTurnPlayer ? false : state.heroPowerUsed,
    opponentPowerUsed: isNewTurnPlayer ? state.opponentPowerUsed : false,
  };
};
