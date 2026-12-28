import { useSoundStore } from '@/store/game/actions/hero-attack'
import type { OnlineCard, OnlineView } from './online.types'

function yourBoard(view: OnlineView) {
  return view.you.deck.filter((card) => card.isOnBoard)
}

function healthFell(previous: OnlineCard[], next: OnlineCard[]) {
  return next.some((card) => {
    const before = previous.find((item) => item.id === card.id)
    return Boolean(before && card.health < before.health)
  })
}

function spentAttack(previous: OnlineCard[], next: OnlineCard[]) {
  return next.some((card) => {
    const before = previous.find((item) => item.id === card.id)
    return Boolean(before?.isCanAttack && !card.isCanAttack)
  })
}

function appeared(previous: OnlineCard[], next: OnlineCard[]) {
  return next.some((card) => !previous.some((item) => item.id === card.id))
}

export function cueOnlineSounds(previous: OnlineView | null, next: OnlineView) {
  if (!previous || previous.matchId !== next.matchId) {
    return
  }

  const sounds = useSoundStore.getState()
  const prevYou = yourBoard(previous)
  const nextYou = yourBoard(next)
  const prevOpp = previous.opponent.board
  const nextOpp = next.opponent.board
  const boardHit = healthFell(prevYou, nextYou) || healthFell(prevOpp, nextOpp)
  const minionSwing = spentAttack(prevYou, nextYou) || spentAttack(prevOpp, nextOpp)
  const youHurt = next.you.health < previous.you.health
  const theyHurt = next.opponent.health < previous.opponent.health

  if (appeared(prevYou, nextYou) || appeared(prevOpp, nextOpp)) {
    sounds.playCardOnTable()
  }

  if (boardHit || (minionSwing && !youHurt && !theyHurt)) {
    sounds.playCardAttack()
  }

  if (youHurt) {
    sounds.playPlayerScream()
  }
  if (theyHurt) {
    sounds.playOpponentScream()
  }
}
