import type { ICard } from "@/card.types"
import type { AiDifficulty } from "@/constants/game/campaign.constants"

export type TPlayer = 'player' | 'opponent'

export interface IGameCard extends ICard {
	id: string
	isTaken: boolean
	isOnHand: boolean
	isOnBoard: boolean
	isCanAttack: boolean
	isPlayedThisTurn: boolean
	/** The ward is still up: the next hit is swallowed. */
	hasWard: boolean
	/** A frozen creature skips its owner's next attack. */
	isFrozen: boolean
}

export interface IHero {
	deck: IGameCard[]
	health: number
	maxHealth: number
	mana: number
	maxMana: number
	/** Mana that will be missing at the start of the next turn. */
	manaDebt?: number
}

/** A campaign boss roars once, at half health. */
export type BossRage = 'calm' | 'roaring' | 'raging'

export interface IGameFnStore {
	startGame: (stageId?: number) => void
	endTurn: () => void
	playCard: (cardId: string) => void
	returnCard: (cardId: string) => void
	attackCard: (attackerId: string, targetId: string) => void
	attackHero: (attackerId: string) => void
	useHeroPower: () => void
	

}

export interface IGameStore extends IGameFnStore {
	player: IHero
	opponent: IHero
	isGameStarted: boolean
	isGameOver: boolean
	currentTurn: TPlayer
	turn: number
	isPlayerTurnNotified: boolean;
	stageId: number
	stageTitle: string
	opponentName: string
	aiDifficulty: AiDifficulty
	heroPowerUsed: boolean
	opponentPowerUsed: boolean
	rage: BossRage
}

export interface CardStatsProps {
	mana: number;
	attack: number;
	health: number;
  }