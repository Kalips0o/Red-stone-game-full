import { useEffect, useRef, useState } from 'react'

/** Keep the player on the board until they confirm that leaving is a defeat. */
export function useLeaveBattleGuard(enabled: boolean) {
  const [isPromptOpen, setIsPromptOpen] = useState(false)
  const enabledRef = useRef(enabled)
  enabledRef.current = enabled

  useEffect(() => {
    if (!enabled) {
      setIsPromptOpen(false)
      return undefined
    }

    const href = `${window.location.pathname}${window.location.search}`
    window.history.pushState({ leaveBattleGuard: true }, '', href)

    const onPopState = () => {
      if (!enabledRef.current) {
        return
      }
      window.history.pushState({ leaveBattleGuard: true }, '', href)
      setIsPromptOpen(true)
    }

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!enabledRef.current) {
        return
      }
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('popstate', onPopState)
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => {
      window.removeEventListener('popstate', onPopState)
      window.removeEventListener('beforeunload', onBeforeUnload)
    }
  }, [enabled])

  return {
    isPromptOpen,
    closePrompt: () => setIsPromptOpen(false),
  }
}
