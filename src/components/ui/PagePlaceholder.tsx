import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Container'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

type PagePlaceholderProps = {
  eyebrow: string
  title: string
  description: string
  children?: ReactNode
}

export function PagePlaceholder({ eyebrow, title, description, children }: PagePlaceholderProps) {
  useDocumentTitle(title)

  return (
    <Container className="py-16 md:py-24">
      <section className="max-w-2xl">
        <p className="text-sm tracking-[0.18em] text-forest uppercase">{eyebrow}</p>
        <h1 className="mt-4 text-4xl leading-tight md:text-6xl">{title}</h1>
        <p className="mt-6 text-base leading-relaxed md:text-lg">{description}</p>
        {children ? <div className="mt-8 flex flex-wrap gap-3">{children}</div> : null}
      </section>
    </Container>
  )
}
