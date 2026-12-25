import { create } from 'zustand'

export type GameLanguage = 'ru' | 'en'

const STORAGE_KEY = 'redstone_settings'

interface StoredSettings {
  language: GameLanguage
  soundEnabled: boolean
  musicEnabled: boolean
}

interface SettingsStore extends StoredSettings {
  setLanguage: (language: GameLanguage) => void
  setSoundEnabled: (soundEnabled: boolean) => void
  setMusicEnabled: (musicEnabled: boolean) => void
}

function readSettings(): StoredSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { language: 'ru', soundEnabled: true, musicEnabled: false }
    }
    const parsed = JSON.parse(raw) as Partial<StoredSettings>
    return {
      language: parsed.language === 'en' ? 'en' : 'ru',
      soundEnabled: parsed.soundEnabled !== false,
      musicEnabled: parsed.musicEnabled === true,
    }
  } catch {
    return { language: 'ru', soundEnabled: true, musicEnabled: false }
  }
}

function writeSettings(settings: StoredSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Ignore private-mode storage failures and keep settings in memory.
  }
}

export function applyDocumentLanguage(language: GameLanguage) {
  document.documentElement.lang = language
}

const initialSettings = readSettings()
applyDocumentLanguage(initialSettings.language)

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  ...initialSettings,
  setLanguage: (language) => {
    const next = { ...get(), language }
    writeSettings({
      language: next.language,
      soundEnabled: next.soundEnabled,
      musicEnabled: next.musicEnabled,
    })
    applyDocumentLanguage(language)
    set({ language })
  },
  setSoundEnabled: (soundEnabled) => {
    const next = { ...get(), soundEnabled }
    writeSettings({
      language: next.language,
      soundEnabled: next.soundEnabled,
      musicEnabled: next.musicEnabled,
    })
    set({ soundEnabled })
  },
  setMusicEnabled: (musicEnabled) => {
    const next = { ...get(), musicEnabled }
    writeSettings({
      language: next.language,
      soundEnabled: next.soundEnabled,
      musicEnabled: next.musicEnabled,
    })
    set({ musicEnabled })
  },
}))
