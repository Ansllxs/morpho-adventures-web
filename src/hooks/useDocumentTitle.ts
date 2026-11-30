import { useEffect } from 'react'
import { brand } from '@/constants/brand'

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title === brand.name ? brand.name : `${title} · ${brand.name}`

    return () => {
      document.title = brand.name
    }
  }, [title])
}
