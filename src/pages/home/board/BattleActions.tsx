import type { CSSProperties } from 'react'
import cn from 'clsx'
import { Flame, HeartPulse, Syringe, Wrench, type LucideIcon } from 'lucide-react'
import type { HeroId } from '@/constants/game/characters.constants'
import { getHeroPower, getHeroPowerMatchLimit, POWER_COST } from '@/constants/game/powers.constants'
import { relicText, toRelics } from '@/constants/game/relics.constants'
import { useI18n } from '@/i18n/use-i18n'
import { canUseHeroPower } from '@/store/game/actions/hero-power'
import { canUseRelic } from '@/store/game/actions/relics'
import { useGameStore } from '@/store/game/game.store'
import { getSelectedHero } from '@/store/hero/hero.store'
import { usePauseStore } from '@/store/pause.store'
import './battle-actions.scss'

const POWER_ICONS: Record<HeroId, LucideIcon> = {
  astra: HeartPulse,
  mira: Syringe,
  kai: Flame,
  bran: Wrench,
}

interface ActionProps {
  Icon: LucideIcon
  color: string
  name: string
  text: string
  note: string
  cost?: number
  usesLeft?: number
  isReady: boolean
  isSpent: boolean
  isPassive?: boolean
  onUse: () => void
}

function BattleAction({ Icon, color, name, text, note, cost, usesLeft, isReady, isSpent, isPassive, onUse }: ActionProps) {
  return (
    <button
      type="button"
      className={cn('battle-action', {
        'battle-action--power': cost !== undefined,
        'battle-action--ready': isReady,
        'battle-action--spent': isSpent,
        'battle-action--passive': isPassive,
      })}
      style={{ '--action': color } as CSSProperties}
      aria-label={`${name}. ${text} ${note}`}
      // Not `disabled`: the tooltip has to work while the action is unavailable.
      aria-disabled={!isReady}
      onClick={() => isReady && onUse()}
    >
      <Icon aria-hidden="true" />
      {cost !== undefined && <span className="battle-action__cost" aria-hidden="true">{cost}</span>}
      {usesLeft !== undefined && <span className="battle-action__uses" aria-hidden="true">{usesLeft}</span>}
      <span className="battle-action__tip" aria-hidden="true">
        <strong>{name}</strong>
        <span>{text}</span>
        <em>{note}</em>
      </span>
    </button>
  )
}

/** The hero power and the relics: everything the player can do besides cards. */
export function BattleActions() {
  const { language, t } = useI18n()
  const state = useGameStore()
  const isPaused = usePauseStore((store) => store.isPaused)
  const hero = getSelectedHero()
  const power = getHeroPower(hero.id)
  const matchLimit = getHeroPowerMatchLimit(hero.id)
  const usesLeft = matchLimit === null ? undefined : state.heroPowerUsesLeft
  const isMatchSpent = matchLimit !== null && state.heroPowerUsesLeft <= 0
  const powerNote = isMatchSpent
    ? t('powerSpentMatch')
    : matchLimit === null
      ? t('powerNote', { cost: POWER_COST })
      : t('powerNoteLimited', { cost: POWER_COST, left: state.heroPowerUsesLeft, limit: matchLimit })

  return (
    <div className="battle-actions" role="group" aria-label={t('battleActions')}>
      <BattleAction
        Icon={POWER_ICONS[hero.id]}
        color={hero.accent}
        name={language === 'en' ? power.nameEn : power.name}
        text={language === 'en' ? power.hintEn : power.hint}
        note={powerNote}
        cost={POWER_COST}
        usesLeft={usesLeft}
        isReady={!isPaused && canUseHeroPower(state)}
        isSpent={state.heroPowerUsed || isMatchSpent}
        onUse={state.useHeroPower}
      />
      {toRelics(state.relics).map((relic) => {
        const text = relicText(relic, language)
        const isSpent = state.usedRelics.includes(relic.id)
        const isPassive = relic.kind === 'passive'
        return (
          <BattleAction
            key={relic.id}
            Icon={relic.Icon}
            color={relic.color}
            name={text.name}
            text={text.effect}
            note={t(isSpent ? 'relicSpent' : isPassive ? 'relicPassive' : 'relicActive')}
            isReady={!isPaused && canUseRelic(state, relic.id)}
            isSpent={isSpent}
            isPassive={isPassive}
            onUse={() => state.useRelic(relic.id)}
          />
        )
      })}
    </div>
  )
}
