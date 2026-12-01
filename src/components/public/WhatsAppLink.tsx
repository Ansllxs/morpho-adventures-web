import type { ReactNode } from 'react'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { whatsappHref } from '@/features/settings/whatsapp'

type WhatsAppLinkProps = {
  message: string
  className?: string
  children: ReactNode
  onClick?: () => void
}

export function WhatsAppLink({ message, className, children, onClick }: WhatsAppLinkProps) {
  const { settings } = usePublicCatalog()
  const href = settings ? whatsappHref(message, settings.whatsappNumber) : undefined

  return (
    <a
      href={href}
      target={href ? '_blank' : undefined}
      rel={href ? 'noopener noreferrer' : undefined}
      aria-disabled={href ? undefined : true}
      className={className}
      onClick={(event) => {
        if (!href) event.preventDefault()
        onClick?.()
      }}
    >
      {children}
    </a>
  )
}
