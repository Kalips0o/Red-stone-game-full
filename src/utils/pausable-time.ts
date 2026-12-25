import { isBattlePaused } from '@/store/pause.store'

export function waitUnpaused(ms: number) {
  return new Promise<void>((resolve) => {
    let remaining = ms
    let last = Date.now()

    const tick = () => {
      const now = Date.now()
      if (!isBattlePaused()) {
        remaining -= now - last
      }
      last = now
      if (remaining <= 0) {
        resolve()
        return
      }
      window.setTimeout(tick, 40)
    }

    window.setTimeout(tick, Math.min(40, ms))
  })
}
