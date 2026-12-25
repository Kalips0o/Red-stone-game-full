import type { IGameCard, IGameStore, TPlayer } from "../game.types";
import { drawCardsAction } from "./draw-cards";
import { useNotificationStore } from "@/store/notiffication/notification.store";

const getNewMana = (currentTurn: number, maxMana: number) => {
  return Math.min(currentTurn, maxMana);
};

const updateCardOnTheEndTurn = (deck: IGameCard[]) =>
  deck.map(card => ({
    ...card,
    isCanAttack: card.isOnBoard,
    isPlayedThisTurn: false
  }));

export const endTurnAction = (state: IGameStore): Partial<IGameStore> => {
  if (state.isGameOver || state.player.health <= 0 || state.opponent.health <= 0) {
    return {
      ...state,
      isGameOver: true,
    };
  }

  const newTurn: TPlayer = state.currentTurn === "player" ? "opponent" : "player";
  const isNewTurnPlayer = newTurn === "player";
  const newTurnNumber = isNewTurnPlayer ? state.turn + 1 : state.turn;

  let newPlayerMana = state.player.mana;
  let newOpponentMana = state.opponent.mana;

  if (isNewTurnPlayer) {
    newPlayerMana = getNewMana(newTurnNumber, state.player.maxMana);
  } else {
    newOpponentMana = getNewMana(newTurnNumber, state.opponent.maxMana);
  }

  const updatedState = {
    ...state,
    currentTurn: newTurn,
    player: {
      ...state.player,
      mana: newPlayerMana,
      deck: updateCardOnTheEndTurn(state.player.deck)
    },
    opponent: {
      ...state.opponent,
      mana: newOpponentMana,
      deck: updateCardOnTheEndTurn(state.opponent.deck)
    },
    turn: newTurnNumber,
    heroPowerUsed: isNewTurnPlayer ? false : state.heroPowerUsed,
    opponentPowerUsed: isNewTurnPlayer ? state.opponentPowerUsed : false,
  };

  if (!isNewTurnPlayer) {
    updatedState.opponent = {
      ...updatedState.opponent,
      deck: drawCardsAction(updatedState.opponent)
    };
  } else {
    updatedState.player = {
      ...updatedState.player,
      deck: drawCardsAction(updatedState.player)
    };
  }

  if (!updatedState.isGameOver) {
    useNotificationStore.getState().show(isNewTurnPlayer ? 'player-turn' : 'opponent-turn');
  }

  return updatedState;
};
