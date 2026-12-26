import type { CSSProperties } from 'react'

export type BoardAtmosphereTheme =
  | 'cave'
  | 'pipeline'
  | 'grove'
  | 'storm'
  | 'deadline'
  | 'palace'
  | 'roses'
  | 'lava'
  | 'tickets'
  | 'trough'
  | 'swamp'
  | 'online'

const PARTICLE_COUNT: Record<BoardAtmosphereTheme, number> = {
  cave: 16,
  pipeline: 14,
  grove: 22,
  storm: 32,
  deadline: 16,
  palace: 14,
  roses: 20,
  lava: 18,
  tickets: 14,
  trough: 16,
  swamp: 8,
  online: 0,
}

interface Props {
  theme: BoardAtmosphereTheme
}

function hash(index: number, salt: number) {
  let value = Math.imul(index + 1, 374761393) + Math.imul(salt + 1, 668265263)
  value = Math.imul(value ^ (value >>> 13), 1274126177)
  value ^= value >>> 16
  return (value >>> 0) / 4294967296
}

function wander(index: number, salt: number, spread: number) {
  return `${Math.round((hash(index, salt) - 0.5) * spread)}px`
}

function particleStyle(theme: BoardAtmosphereTheme, index: number): CSSProperties {
  const left = 3 + hash(index, 1) * 94
  const top = 6 + hash(index, 2) * 82
  const delay = -hash(index, 3) * 9
  const duration = 6 + hash(index, 4) * 8
  const size = 4 + Math.round(hash(index, 5) * 5)

  const style: CSSProperties = {
    left: `${left}%`,
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`,
    ['--dx1' as string]: wander(index, 6, 84),
    ['--dy1' as string]: wander(index, 7, 72),
    ['--dx2' as string]: wander(index, 8, 96),
    ['--dy2' as string]: wander(index, 9, 80),
    ['--dx3' as string]: wander(index, 10, 70),
    ['--dy3' as string]: wander(index, 11, 64),
  }

  if (theme === 'grove' || theme === 'swamp' || theme === 'pipeline' || theme === 'palace') {
    style.top = `${top}%`
  }

  if (theme === 'grove') {
    style.width = `${size}px`
    style.height = `${size}px`
  }

  if (theme === 'storm' || theme === 'roses') {
    style.top = `${-12 - hash(index, 12) * 18}%`
  }

  if (theme === 'cave' || theme === 'deadline' || theme === 'lava' || theme === 'tickets' || theme === 'trough') {
    style.bottom = `${-4 + hash(index, 13) * 8}%`
  }

  return style
}

export function BoardAtmosphere({ theme }: Props) {
  if (theme === 'online') {
    return null
  }

  const count = PARTICLE_COUNT[theme]

  return (
    <div className={`board-atmosphere board-atmosphere--${theme}`} aria-hidden="true">
      {theme === 'swamp' && (
        <>
          <span className="fog fog-a" />
          <span className="fog fog-b" />
          <span className="fog fog-c" />
        </>
      )}
      {theme === 'storm' && <span className="storm-flash" />}
      {theme === 'palace' && <span className="palace-mist" />}
      {theme === 'lava' && <span className="lava-heat" />}
      {theme === 'deadline' && <span className="deadline-smoke" />}
      {theme === 'cave' && <span className="cave-glow" />}
      {theme === 'pipeline' && <span className="pipeline-glow" />}
      {theme === 'trough' && <span className="trough-steam" />}
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className="fx" style={particleStyle(theme, index)} />
      ))}
    </div>
  )
}
