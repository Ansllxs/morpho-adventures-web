import type { ReactNode } from 'react'
import { whatsappHref } from '@/features/settings/whatsapp'

type WhatsAppLinkProps = {
  message: string
  className?: string
  children: ReactNode
  onClick?: () => void
}

export function WhatsAppLink({ message, className, children, onClick }: WhatsAppLinkProps) {
  return (
    <a
      href={whatsappHref(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={onClick}
    >
      {children}
    </a>
  )
}
