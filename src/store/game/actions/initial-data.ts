import { type IGameFnStore, type IGameStore, type IHero } from '../game.types'

export const initialPlayerData: IHero = {
	deck: [],
	health: 25,
	maxHealth: 25,
	mana: 1,
	maxMana: 6,
}

export const initialGameData: Omit<
IGameStore,
keyof IGameFnStore
 > = {
	player: initialPlayerData,
	opponent: initialPlayerData,
	currentTurn: 'player',
	isGameOver: false,
	isGameStarted: true,
	turn: 1,
	isPlayerTurnNotified: true,
	stageId: 0,
	stageTitle: 'Training',
	opponentName: 'Гвоздодёр Петрович',
	aiDifficulty: 'normal',
	heroPowerUsed: false,
	opponentPowerUsed: false,
	rage: 'calm',
}
