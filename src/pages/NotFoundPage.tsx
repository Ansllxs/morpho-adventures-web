import { Container } from '@/components/ui/Container'
import { usePageMeta } from '@/features/seo/usePageMeta'
import { useLanguage } from '@/i18n/useLanguage'
import type { AppLanguage } from '@/types/language'

type NotFoundPageProps = {
  language?: AppLanguage
}

export function NotFoundPage({ language }: NotFoundPageProps) {
  const { t } = useLanguage()
  const copy =
    language === 'es'
      ? { title: 'Página no encontrada', description: 'Esta dirección no forma parte del panel.' }
      : { title: t('notFound.title'), description: t('notFound.text') }
  usePageMeta({
    title: copy.title,
    description: copy.description,
    path: typeof window === 'undefined' ? '/' : window.location.pathname,
    index: false,
  })

  return (
    <Container className="py-16 md:py-24">
      <h1 className="text-5xl">{copy.title}</h1>
      <p className="mt-4 max-w-xl">{copy.description}</p>
    </Container>
  )
}
