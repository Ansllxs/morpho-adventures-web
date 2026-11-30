import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

type ContainerProps = {
  children: ReactNode
  className?: string
}

export function Container({ children, className }: ContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full max-w-[1600px] px-[clamp(1.25rem,2.5vw,3.5rem)]',
        className,
      )}
    >
      {children}
    </div>
  )
}
