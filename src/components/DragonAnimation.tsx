import { useEffect, useState } from 'react'
import dragonGif from '/assets/dragon.gif'

export const DragonAnimation = () => {
  const [flight, setFlight] = useState(0)

  useEffect(() => {
    const first = window.setTimeout(() => {
      setFlight(1)
    }, 4200)

    const loop = window.setInterval(() => {
      setFlight((current) => current + 1)
    }, 48000)

    return () => {
      window.clearTimeout(first)
      window.clearInterval(loop)
    }
  }, [])

  if (!flight) {
    return null
  }

  return (
    <div
      key={flight}
      className="dragon-flight"
      style={{
        backgroundImage: `url(${dragonGif})`,
      }}
    />
  )
}
