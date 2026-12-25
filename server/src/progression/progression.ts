export const WIN_XP = 50
export const LOSS_XP = 15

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
