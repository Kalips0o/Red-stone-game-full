import cn from 'clsx'
import type { ICard } from '@/card.types'
import { ABILITIES, getAbility } from '@/constants/game/abilities.constants'
import { useI18n } from '@/i18n/use-i18n'

interface Props {
  card: Pick<ICard, 'type' | 'ability'>
  isBelow?: boolean
}

/** Explains the card's ability next to the card, so the art itself stays uncovered. */
export function AbilityNote({ card, isBelow }: Props) {
  const { t } = useI18n()
  const ability = getAbility(card)
  if (!ability) return null
  const { color, name, text } = ABILITIES[ability]

  return (
    <div className={cn('ability-note', { 'ability-note--below': isBelow })} style={{ borderColor: color }}>
      <strong style={{ color }}>{t(name)}</strong>
      {t(text)}
    </div>
  )
}
