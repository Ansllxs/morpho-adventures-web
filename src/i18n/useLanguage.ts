import { createContext, useContext } from 'react'
import type { MessageKey } from '@/i18n/messages'
import type { AppLanguage } from '@/types/language'

export type LanguageContextValue = {
  language: AppLanguage
  setLanguage: (language: AppLanguage) => void
  t: (key: MessageKey, vars?: Record<string, string>) => string
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)

export function useLanguage() {
  const value = useContext(LanguageContext)
  if (!value) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return value
}
