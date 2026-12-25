import { CARDS } from '../cards'
import {
  EngineCard,
  EnginePlayer,
  EngineState,
  MAX_BOARD_CARDS,
  MAX_HAND_CARDS,
  PlayerView,
  PublicCard,
} from './types'
import { getHeroStats } from '../heroes'

function shuffle<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** The first turn has one mana and few cards cost one: make sure there is something to play. */
function ensureOpeningPlay<T extends { mana: number }>(cards: T[]): T[] {
  const index = cards.findIndex((card) => card.mana <= 1)
  if (index < MAX_HAND_CARDS) return cards
  const next = [...cards]
  const last = MAX_HAND_CARDS - 1
  ;[next[last], next[index]] = [next[index], next[last]]
  return next
}

function createDeck(ownerId: string): EngineCard[] {
  return ensureOpeningPlay(shuffle(CARDS)).map((card, index) => ({
    ...card,
    id: `${ownerId}-${card.catalogId}-${index}`,
    isTaken: false,
    isOnHand: false,
    isOnBoard: false,
    isCanAttack: false,
    isPlayedThisTurn: false,
    hasWard: false,
  }))
}

function dealOpeningHand(deck: EngineCard[]): EngineCard[] {
  return deck.map((card, index) => ({
    ...card,
    isOnHand: index < MAX_HAND_CARDS,
    isTaken: index < MAX_HAND_CARDS,
  }))
}

function cloneState(state: EngineState): EngineState {
  return structuredClone(state)
}

function getPlayer(state: EngineState, userId: string) {
  const index = state.players.findIndex((player) => player.userId === userId)
  if (index === -1) {
    throw new Error('Player is not in this match')
  }
  return { player: state.players[index], index: index as 0 | 1 }
}

function getOpponent(state: EngineState, userId: string) {
  return state.players.find((player) => player.userId !== userId)!
}

function assertCurrentPlayer(state: EngineState, userId: string) {
  if (state.isGameOver) {
    throw new Error('Match is already finished')
  }
  if (state.players[state.currentPlayerIndex].userId !== userId) {
    throw new Error('It is not your turn')
  }
}

function boardCards(player: EnginePlayer) {
  return player.deck.filter((card) => card.isOnBoard)
}

function hasTaunt(player: EnginePlayer) {
  return boardCards(player).some((card) => card.type === 'taunt')
}

/** A ward swallows the whole first hit, so venom behind it never reaches the creature. */
function hitCard(target: EngineCard, source: EngineCard) {
  if (source.attack <= 0) return 0
  if (target.hasWard) {
    target.hasWard = false
    return 0
  }
  target.health -= source.attack
  if (source.ability === 'venom') target.health = Math.min(0, target.health)
  return source.attack
}

function healFromLifesteal(player: EnginePlayer, card: EngineCard, dealt: number) {
  if (card.ability !== 'lifesteal') return
  player.health = Math.min(player.maxHealth, player.health + dealt)
}

function handCards(player: EnginePlayer) {
  return player.deck.filter((card) => card.isOnHand)
}

function drawCards(player: EnginePlayer) {
  const needed = MAX_HAND_CARDS - handCards(player).length
  let drawn = 0
  player.deck = player.deck.map((card) => {
    if (!card.isTaken && !card.isOnHand && drawn < needed) {
      drawn += 1
      return { ...card, isOnHand: true, isTaken: true }
    }
    return card
  })
}

function refreshBoard(player: EnginePlayer) {
  player.deck = player.deck.map((card) => ({
    ...card,
    isCanAttack: card.isOnBoard,
    isPlayedThisTurn: false,
  }))
}

function finishIfNeeded(state: EngineState) {
  const [first, second] = state.players
  if (first.health <= 0 || second.health <= 0) {
    state.isGameOver = true
    if (first.health <= 0 && second.health <= 0) {
      state.winnerId = null
    } else {
      state.winnerId = first.health > 0 ? first.userId : second.userId
    }
  }
}

function toPublicCard(card: EngineCard): PublicCard {
  return {
    id: card.id,
    name: card.name,
    mana: card.mana,
    health: card.health,
    attack: card.attack,
    type: card.type,
    ability: card.ability,
    imageUrl: card.imageUrl,
    isOnHand: card.isOnHand,
    isOnBoard: card.isOnBoard,
    isCanAttack: card.isCanAttack,
    isPlayedThisTurn: card.isPlayedThisTurn,
    hasWard: card.hasWard,
  }
}

export function createMatchState(
  matchId: string,
  playerOne: { userId: string; username: string; heroId?: string },
  playerTwo: { userId: string; username: string; heroId?: string },
): EngineState {
  const firstHero = getHeroStats(playerOne.heroId)
  const secondHero = getHeroStats(playerTwo.heroId)

  return {
    matchId,
    players: [
      {
        userId: playerOne.userId,
        username: playerOne.username,
        heroId: firstHero.id,
        health: firstHero.health,
        maxHealth: firstHero.health,
        mana: 1,
        maxMana: firstHero.maxMana,
        deck: dealOpeningHand(createDeck(playerOne.userId)),
      },
      {
        userId: playerTwo.userId,
        username: playerTwo.username,
        heroId: secondHero.id,
        health: secondHero.health,
        maxHealth: secondHero.health,
        mana: 1,
        maxMana: secondHero.maxMana,
        deck: dealOpeningHand(createDeck(playerTwo.userId)),
      },
    ],
    currentPlayerIndex: 0,
    turn: 1,
    isGameOver: false,
    winnerId: null,
  }
}

export function playCard(state: EngineState, userId: string, cardId: string) {
  const next = cloneState(state)
  assertCurrentPlayer(next, userId)
  const { player } = getPlayer(next, userId)
  const card = player.deck.find((item) => item.id === cardId)

  if (!card || !card.isOnHand) {
    throw new Error('Card is not in hand')
  }
  if (player.mana < card.mana) {
    throw new Error('Not enough mana')
  }
  if (boardCards(player).length >= MAX_BOARD_CARDS) {
    throw new Error('Board is full')
  }

  card.isOnHand = false
  card.isOnBoard = true
  card.isPlayedThisTurn = true
  card.isCanAttack = card.ability === 'charge'
  card.hasWard = card.ability === 'ward'
  player.mana -= card.mana
  return next
}

export function returnCard(state: EngineState, userId: string, cardId: string) {
  const next = cloneState(state)
  assertCurrentPlayer(next, userId)
  const { player } = getPlayer(next, userId)
  const card = player.deck.find((item) => item.id === cardId)

  if (!card || !card.isOnBoard || !card.isPlayedThisTurn) {
    throw new Error('Card cannot be returned')
  }

  card.isOnBoard = false
  card.isOnHand = true
  card.isPlayedThisTurn = false
  card.isCanAttack = false
  card.hasWard = false
  player.mana += card.mana
  return next
}

export function attackCard(
  state: EngineState,
  userId: string,
  attackerId: string,
  targetId: string,
) {
  const next = cloneState(state)
  assertCurrentPlayer(next, userId)
  const { player } = getPlayer(next, userId)
  const opponent = getOpponent(next, userId)
  const attacker = player.deck.find((card) => card.id === attackerId)
  const target = opponent.deck.find((card) => card.id === targetId)

  if (!attacker || !attacker.isOnBoard || !attacker.isCanAttack) {
    throw new Error('This card cannot attack')
  }
  if (!target || !target.isOnBoard) {
    throw new Error('Invalid target')
  }

  if (target.type !== 'taunt' && hasTaunt(opponent)) {
    throw new Error('You must attack a taunt card first')
  }

  const dealt = hitCard(target, attacker)
  const received = hitCard(attacker, target)
  healFromLifesteal(player, attacker, dealt)
  healFromLifesteal(opponent, target, received)
  attacker.isCanAttack = false
  // A creature that has already fought cannot be taken back for a mana refund.
  attacker.isPlayedThisTurn = false

  player.deck = player.deck.filter((card) => card.health > 0)
  opponent.deck = opponent.deck.filter((card) => card.health > 0)
  finishIfNeeded(next)
  return next
}

export function attackHero(state: EngineState, userId: string, attackerId: string) {
  const next = cloneState(state)
  assertCurrentPlayer(next, userId)
  const { player } = getPlayer(next, userId)
  const opponent = getOpponent(next, userId)
  const attacker = player.deck.find((card) => card.id === attackerId)

  if (!attacker || !attacker.isOnBoard || !attacker.isCanAttack) {
    throw new Error('This card cannot attack')
  }

  if (hasTaunt(opponent)) {
    throw new Error('You must attack a taunt card first')
  }

  opponent.health = Math.max(0, opponent.health - attacker.attack)
  healFromLifesteal(player, attacker, attacker.attack)
  attacker.isCanAttack = false
  attacker.isPlayedThisTurn = false
  finishIfNeeded(next)
  return next
}

export function endTurn(state: EngineState, userId: string) {
  const next = cloneState(state)
  assertCurrentPlayer(next, userId)
  finishIfNeeded(next)
  if (next.isGameOver) {
    return next
  }

  const nextIndex = next.currentPlayerIndex === 0 ? 1 : 0
  next.currentPlayerIndex = nextIndex

  if (nextIndex === 0) {
    next.turn += 1
  }

  const active = next.players[nextIndex]
  active.mana = Math.min(next.turn, active.maxMana)
  refreshBoard(next.players[0])
  refreshBoard(next.players[1])
  drawCards(active)
  return next
}

export function surrender(state: EngineState, userId: string) {
  const next = cloneState(state)
  if (next.isGameOver) {
    return next
  }

  const opponent = getOpponent(next, userId)
  next.isGameOver = true
  next.winnerId = opponent.userId
  return next
}

export function toPlayerView(state: EngineState, userId: string): PlayerView {
  const { player } = getPlayer(state, userId)
  const opponent = getOpponent(state, userId)

  return {
    matchId: state.matchId,
    you: {
      userId: player.userId,
      username: player.username,
      heroId: player.heroId,
      health: player.health,
      maxHealth: player.maxHealth,
      mana: player.mana,
      maxMana: player.maxMana,
      deck: player.deck
        .filter((card) => card.isOnHand || card.isOnBoard)
        .map(toPublicCard),
    },
    opponent: {
      userId: opponent.userId,
      username: opponent.username,
      heroId: opponent.heroId,
      health: opponent.health,
      maxHealth: opponent.maxHealth,
      mana: opponent.mana,
      maxMana: opponent.maxMana,
      handCount: handCards(opponent).length,
      deckCount: opponent.deck.filter((card) => !card.isTaken).length,
      board: boardCards(opponent).map(toPublicCard),
    },
    currentTurn:
      state.players[state.currentPlayerIndex].userId === userId
        ? 'you'
        : 'opponent',
    turn: state.turn,
    isGameOver: state.isGameOver,
    winnerId: state.winnerId,
  }
}
