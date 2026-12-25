import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '@/i18n/use-i18n'
import { usePauseStore } from '@/store/pause.store'
import { PauseMenu } from './PauseMenu'
import './ExitToMenuButton.scss'

export function ExitToMenuButton() {
  const [isOpen, setIsOpen] = useState(false)
  const pause = usePauseStore((state) => state.pause)
  const resume = usePauseStore((state) => state.resume)
  const { t } = useI18n()

  const openMenu = () => {
    pause()
    setIsOpen(true)
  }

  const closeMenu = () => {
    resume()
    setIsOpen(false)
  }

  return (
    <>
      <button className="exit-to-menu" onClick={openMenu}>
        {t('menu')}
      </button>
      {isOpen && createPortal(<PauseMenu onContinue={closeMenu} />, document.body)}
    </>
  )
}
