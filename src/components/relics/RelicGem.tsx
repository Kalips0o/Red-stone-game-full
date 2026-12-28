import type { CSSProperties } from 'react'
import cn from 'clsx'
import { Lock, Plus } from 'lucide-react'
import type { Relic } from '@/constants/game/relics.constants'
import './relics.scss'

interface Props {
  /** Without a relic the gem is an empty socket. */
  relic?: Relic
  isLocked?: boolean
  className?: string
}

export function RelicGem({ relic, isLocked, className }: Props) {
  const Icon = relic?.Icon ?? (isLocked ? Lock : Plus)
  return (
    <span
      className={cn('relic-gem', { 'relic-gem--empty': !relic, 'relic-gem--locked': isLocked }, className)}
      style={relic && ({ '--relic': relic.color } as CSSProperties)}
      aria-hidden="true"
    >
      <Icon />
    </span>
  )
}
