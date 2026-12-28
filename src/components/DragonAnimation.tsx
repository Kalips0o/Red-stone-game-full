import { useEffect, useRef, useState } from 'react'
import dragonGif from '/assets/dragon.gif'
import { usePauseStore } from '@/store/pause.store'

const DELAY_MS = 3 * 60 * 1000

export const DragonAnimation = () => {
  const isPaused = usePauseStore((state) => state.isPaused)
  const [visible, setVisible] = useState(false)
  const elapsedRef = useRef(0)
  const lastTickRef = useRef(performance.now())
  const startedRef = useRef(false)

  useEffect(() => {
    lastTickRef.current = performance.now()
    const timer = window.setInterval(() => {
      const now = performance.now()
      const delta = now - lastTickRef.current
      lastTickRef.current = now
      if (usePauseStore.getState().isPaused) {
        return
      }
      elapsedRef.current += delta
      if (!startedRef.current && elapsedRef.current >= DELAY_MS) {
        startedRef.current = true
        setVisible(true)
        window.clearInterval(timer)
      }
    }, 250)

    return () => window.clearInterval(timer)
  }, [])

  if (!visible) {
    return null
  }

  return (
    <div
      className={`dragon-flight${isPaused ? ' is-paused' : ''}`}
      style={{ backgroundImage: `url(${dragonGif})` }}
      onAnimationEnd={() => setVisible(false)}
    />
  )
}
