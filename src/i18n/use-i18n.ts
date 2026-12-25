import { useSettingsStore } from '@/store/settings/settings.store'
import { translate, type MessageKey } from './messages'

export function useI18n() {
  const language = useSettingsStore((state) => state.language)
  const t = (key: MessageKey, vars?: Record<string, string | number>) => translate(language, key, vars)
  return { language, t }
}

export function tNow(key: MessageKey, vars?: Record<string, string | number>) {
  return translate(useSettingsStore.getState().language, key, vars)
}
