import { useEffect, useRef } from 'react'
import { useSettingsStore } from '@/store/settings/settings.store'

export function BackgroundMusic() {
  const musicEnabled = useSettingsStore((state) => state.musicEnabled)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) {
      return
    }

    if (!musicEnabled) {
      audio.pause()
      return
    }

    const play = () => {
      void audio.play().catch(() => undefined)
    }

    play()
    document.addEventListener('click', play)
    return () => {
      document.removeEventListener('click', play)
    }
  }, [musicEnabled])

  return (
    <audio ref={audioRef} loop preload="auto">
      <source src="/assets/music/adventure.mp3" type="audio/mp3" />
    </audio>
  )
}
