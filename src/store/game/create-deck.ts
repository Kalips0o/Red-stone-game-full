import type { ICard } from '@/card.types'
import type { IGameCard, TPlayer } from './game.types'
import { CARDS } from "../../constants/game/cards.constants"

export function createDeck(typePlayer: TPlayer, cards: ICard[] = CARDS): IGameCard[] {
    return cards.map((card, index) => ({
        ...card,
        id: index + 1 + '' + typePlayer,
        isPlayedThisTurn: false,
        isTaken: false,
        isOnBoard: false,
        isCanAttack: false,
        isOnHand: false,
        hasWard: false,
        isFrozen: false,
    }))
}
