import { useEffect, useRef } from 'react'

const COLORS = ['255,196,120', '255,120,70', '255,74,58']
const AREA_PER_EMBER = 15000
const MAX_EMBERS = 90

const between = (min: number, max: number) => min + Math.random() * (max - min)

function createEmber(width: number, height: number, anywhere: boolean) {
  return {
    x: between(0, width),
    y: anywhere ? between(0, height) : height + 10,
    radius: between(0.7, 2.6),
    speed: between(14, 52),
    heading: -Math.PI / 2 + between(-0.7, 0.7),
    turn: between(-1, 1),
    age: 0,
    life: between(5, 14),
    flicker: between(2, 7),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  }
}

/** Sparks wander on their own: each one keeps changing its mind about where to fly. */
export function TitleEmbers() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let width = 0
    let height = 0
    let frame = 0
    let last = 0
    let embers: ReturnType<typeof createEmber>[] = []

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.globalCompositeOperation = 'lighter'
      const count = Math.min(MAX_EMBERS, Math.round((width * height) / AREA_PER_EMBER))
      embers = Array.from({ length: count }, () => createEmber(width, height, true))
    }

    const draw = (now: number) => {
      const step = Math.min((now - last) / 1000, 0.05)
      last = now
      context.clearRect(0, 0, width, height)

      embers.forEach((ember, index) => {
        ember.age += step
        ember.turn = Math.max(-1.6, Math.min(1.6, ember.turn + between(-5, 5) * step))
        ember.heading += (ember.turn + (-Math.PI / 2 - ember.heading) * 0.5) * step
        ember.x += Math.cos(ember.heading) * ember.speed * step
        ember.y += Math.sin(ember.heading) * ember.speed * step

        if (ember.age > ember.life || ember.y < -20) {
          embers[index] = createEmber(width, height, Math.random() < 0.6)
          return
        }

        const fade = Math.sin((ember.age / ember.life) * Math.PI)
        const alpha = fade * (0.65 + 0.35 * Math.sin(ember.age * ember.flicker))
        context.fillStyle = `rgba(${ember.color},${alpha * 0.16})`
        context.beginPath()
        context.arc(ember.x, ember.y, ember.radius * 4.5, 0, Math.PI * 2)
        context.fill()
        context.fillStyle = `rgba(${ember.color},${alpha})`
        context.beginPath()
        context.arc(ember.x, ember.y, ember.radius, 0, Math.PI * 2)
        context.fill()
      })

      frame = requestAnimationFrame(draw)
    }

    const toggle = () => {
      cancelAnimationFrame(frame)
      if (document.hidden) return
      last = performance.now()
      frame = requestAnimationFrame(draw)
    }

    resize()
    toggle()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', toggle)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', toggle)
    }
  }, [])

  return <canvas ref={ref} className="title-embers" aria-hidden="true" />
}
