import { PagePlaceholder } from '@/components/ui/PagePlaceholder'
import type { AppLanguage } from '@/types/language'

type NotFoundPageProps = {
  language?: AppLanguage
}

const copy = {
  en: {
    eyebrow: 'Morpho Adventures',
    title: 'Page not found',
    description: 'This address is not part of the site.',
  },
  es: {
    eyebrow: 'Administración',
    title: 'Página no encontrada',
    description: 'Esta dirección no forma parte del panel.',
  },
} as const

export function NotFoundPage({ language = 'en' }: NotFoundPageProps) {
  const content = copy[language]

  return (
    <PagePlaceholder
      eyebrow={content.eyebrow}
      title={content.title}
      description={content.description}
    />
  )
}
