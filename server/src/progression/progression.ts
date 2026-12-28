export const WIN_XP = 50
export const LOSS_XP = 15

export type DuelKind = 'campaign' | 'training' | 'arena' | 'friendly'

/** Friendly duels pay once per new opponent, so two friends cannot farm each other. */
const DUEL_SHARDS: Record<DuelKind, { win: number; loss: number }> = {
  campaign: { win: 30, loss: 10 },
  training: { win: 15, loss: 5 },
  arena: { win: 40, loss: 15 },
  friendly: { win: 0, loss: 0 },
}

export const NEW_FRIEND_SHARDS = 60

export function duelShards(kind: DuelKind, won: boolean) {
  return won ? DUEL_SHARDS[kind].win : DUEL_SHARDS[kind].loss
}

export function firstClearShards(stageId: number) {
  return 40 + stageId * 10
}

export function xpToNextLevel(level: number) {
  return 100 + (level - 1) * 50
}

export function applyXp(
  level: number,
  xp: number,
  gained: number,
): { level: number; xp: number; leveledUp: boolean } {
  let nextLevel = level
  let nextXp = xp + gained
  let leveledUp = false

  while (nextXp >= xpToNextLevel(nextLevel)) {
    nextXp -= xpToNextLevel(nextLevel)
    nextLevel += 1
    leveledUp = true
  }

  return { level: nextLevel, xp: nextXp, leveledUp }
}
