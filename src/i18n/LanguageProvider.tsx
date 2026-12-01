import { useMemo, useState, type ReactNode } from 'react'
import { translate } from '@/i18n/messages'
import { LanguageContext, type LanguageContextValue } from '@/i18n/useLanguage'
import type { AppLanguage } from '@/types/language'

const storageKey = 'morpho-language'

function readLanguage(): AppLanguage {
  try {
    return localStorage.getItem(storageKey) === 'es' ? 'es' : 'en'
  } catch {
    return 'en'
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>(readLanguage)

  const value = useMemo<LanguageContextValue>(() => {
    function setLanguage(next: AppLanguage) {
      setLanguageState(next)
      try {
        localStorage.setItem(storageKey, next)
      } catch {
        // The choice still applies for this visit when storage is unavailable.
      }
    }

    return {
      language,
      setLanguage,
      t: (key, vars) => translate(language, key, vars),
    }
  }, [language])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

