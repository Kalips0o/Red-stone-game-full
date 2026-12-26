import { useEffect, useState, type CSSProperties } from 'react'
import { getArena } from '@/constants/game/arena.constants'
import { CAMPAIGN_STAGES } from '@/constants/game/campaign.constants'
import { localizeStage } from '@/i18n/campaign.i18n'
import { useI18n } from '@/i18n/use-i18n'

const TURN_MS = 4500

/** Centre of each portrait in percent of the screen; size in title units (`--u`). */
const SEATS: Record<number, { x: number; y: number; size: number }> = {
  1: { x: 10, y: 85, size: 20 },
  2: { x: 77, y: 72, size: 20 },
  3: { x: 23, y: 72, size: 20 },
  4: { x: 90, y: 17, size: 20 },
  5: { x: 77, y: 33, size: 20 },
  6: { x: 10, y: 17, size: 20 },
  7: { x: 10, y: 50, size: 23 },
  8: { x: 90, y: 50, size: 23 },
  9: { x: 23, y: 33, size: 20 },
  10: { x: 90, y: 85, size: 22 },
}

const FIRST_SPEAKERS = [10, 7, 5, 1, 8, 9, 2, 6, 3, 4]

const portraitOf = (avatarUrl: string, isLaughing: boolean) => {
  const name = /opponent-(\w+)\.png/.exec(avatarUrl)?.[1]
  const version = name === 'pm' ? '?v=16' : name === 'boss' ? '?v=4' : ''
  return `/assets/title/villain-${name}${isLaughing ? '-win' : ''}.png${version}`
}

export function TitleVillains() {
  const { language, t } = useI18n()
  const [turn, setTurn] = useState(0)
  const [pickedId, setPickedId] = useState<number | null>(null)
  const activeId = pickedId ?? FIRST_SPEAKERS[turn % FIRST_SPEAKERS.length]

  useEffect(() => {
    if (pickedId) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setTurn((value) => value + 1)
    }, TURN_MS)
    return () => window.clearInterval(timer)
  }, [pickedId])

  const villains = CAMPAIGN_STAGES.map((stage) => ({
    ...localizeStage(stage, language),
    arena: getArena(stage.atmosphere, language),
    seat: SEATS[stage.id],
  }))
  const active = villains.find((villain) => villain.id === activeId) ?? villains[0]

  return (
    <section className="title-villains" aria-label={t('welcomeRoster')} onMouseLeave={() => setPickedId(null)}>
      <p className="title-villains__quote" style={{ '--accent': active.arena.accent } as CSSProperties} aria-hidden="true">
        <strong>{active.opponentName}</strong>
        {active.arena.quote}
      </p>
      {villains.map((villain, index) => {
        const { seat } = villain
        const isActive = villain.id === active.id
        return (
          <button
            key={villain.id}
            type="button"
            className={[
              'title-villain',
              isActive && 'title-villain--active',
              seat.x > 50 && 'title-villain--right',
              seat.y > 80 && 'title-villain--low',
              seat.y > 60 && seat.y <= 80 && 'title-villain--flank',
              seat.y < 40 && Math.abs(seat.x - 50) < 30 && 'title-villain--inner',
            ].filter(Boolean).join(' ')}
            style={{
              '--x': `${seat.x}%`,
              '--y': `${seat.y}%`,
              '--size': seat.size,
              '--accent': villain.arena.accent,
              '--delay': `${0.35 + index * 0.06}s`,
              '--sway': `${-index * 1.3}s`,
            } as CSSProperties}
            aria-pressed={isActive}
            aria-label={`${villain.opponentName}: ${villain.arena.quote}`}
            onMouseEnter={() => setPickedId(villain.id)}
            onFocus={() => setPickedId(villain.id)}
            onBlur={() => setPickedId(null)}
            onClick={() => setPickedId(villain.id)}
          >
            <span className="title-villain__face">
              <img src={portraitOf(villain.avatarUrl, false)} alt="" />
              <img className="title-villain__laugh" src={portraitOf(villain.avatarUrl, true)} alt="" />
            </span>
            {isActive && (
              <span className="title-villain__bubble">
                <strong>{villain.opponentName}</strong>
                {villain.arena.quote}
              </span>
            )}
          </button>
        )
      })}
    </section>
  )
}
