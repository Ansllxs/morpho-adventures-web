import { useEffect } from 'react'
import type { AppLanguage } from '@/types/language'

export function useDocumentLanguage(language: AppLanguage) {
  useEffect(() => {
    const previous = document.documentElement.lang
    document.documentElement.lang = language

    return () => {
      document.documentElement.lang = previous
    }
  }, [language])
}
