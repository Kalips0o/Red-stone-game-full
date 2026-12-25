import { useSettingsStore, type GameLanguage } from '@/store/settings/settings.store'
import './LanguageSwitcher.scss'

export function LanguageSwitcher() {
  const language = useSettingsStore((state) => state.language)
  const setLanguage = useSettingsStore((state) => state.setLanguage)

  const pick = (next: GameLanguage) => {
    setLanguage(next)
  }

  return (
    <div className="lang-switch" role="group" aria-label="Language">
      <button type="button" className={language === 'ru' ? 'active' : ''} onClick={() => pick('ru')}>
        RU
      </button>
      <button type="button" className={language === 'en' ? 'active' : ''} onClick={() => pick('en')}>
        EN
      </button>
    </div>
  )
}
