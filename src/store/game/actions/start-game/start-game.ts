import { MAX_HAND_CARDS } from "@/constants/game/core.constants";
import { getCampaignStage } from "@/constants/game/campaign.constants";
import { CARDS } from "@/constants/game/cards.constants";
import { createDeck } from "../../create-deck";
import { type IGameCard, type IGameStore } from "../../game.types";
import { initialGameData } from "../initial-data";
import shuffle from 'lodash/shuffle';
import { useSelectAttacker } from "../select-attacker";
import { useAttackedCardStore } from '../attacked-card';
import { ensureOpeningPlay } from '../combat';
import { useOpponentLineStore } from '../opponent-line.store';
import { getSelectedHero } from "@/store/hero/hero.store";

const getFirstCards = (deck: IGameCard[]): IGameCard[] =>
  deck.map((card, index) => ({
    ...card,
    isOnHand: index < MAX_HAND_CARDS,
    isTaken: index < MAX_HAND_CARDS,
  }));

export const startGameAction = (stageId?: number): Partial<IGameStore> => {
  useSelectAttacker.getState().setCardAttackerId(null);
  useAttackedCardStore.getState().setAttackedCardId(null);
  useOpponentLineStore.getState().clear();

  const stage = getCampaignStage(stageId);
  const opponentCards =
    stage.opponentMaxCardMana == null
      ? CARDS
      : CARDS.filter((card) => card.mana <= stage.opponentMaxCardMana!);

  const playerInitialDeck = ensureOpeningPlay(shuffle(createDeck('player')));
  const opponentInitialDeck = ensureOpeningPlay(shuffle(createDeck('opponent', opponentCards)));
  const hero = getSelectedHero();
  const playerHealth = Math.max(1, stage.playerHealth + hero.healthBonus);
  const playerMaxMana = Math.max(1, stage.playerMaxMana + hero.manaBonus);

  return {
    ...initialGameData,
    stageId: stage.id,
    stageTitle: stage.title,
    opponentName: stage.opponentName,
    aiDifficulty: stage.aiDifficulty,
    player: {
      ...initialGameData.player,
      health: playerHealth,
      maxHealth: playerHealth,
      maxMana: playerMaxMana,
      deck: getFirstCards(playerInitialDeck),
    },
    opponent: {
      ...initialGameData.opponent,
      health: stage.opponentHealth,
      maxHealth: stage.opponentHealth,
      maxMana: stage.opponentMaxMana,
      deck: getFirstCards(opponentInitialDeck),
    },
  };
};
