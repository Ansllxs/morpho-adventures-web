import { Container } from '@/components/ui/Container'
import type { AppLanguage } from '@/types/language'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

type NotFoundPageProps = {
  language?: AppLanguage
}

export function NotFoundPage({ language = 'en' }: NotFoundPageProps) {
  const copy =
    language === 'es'
      ? { title: 'Página no encontrada', description: 'Esta dirección no forma parte del panel.' }
      : { title: 'Page not found', description: 'This address is not part of the site.' }
  useDocumentTitle(copy.title)

  return (
    <Container className="py-16 md:py-24">
      <h1 className="text-5xl">{copy.title}</h1>
      <p className="mt-4 max-w-xl">{copy.description}</p>
    </Container>
  )
}
