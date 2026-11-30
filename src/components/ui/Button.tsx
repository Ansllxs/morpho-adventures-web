import type { ButtonHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router'
import { cn } from '@/utils/cn'

const variants = {
  primary: 'bg-forest text-ivory hover:bg-forest/90',
  secondary: 'border border-forest bg-transparent text-forest hover:border-olive hover:text-olive',
} as const

const buttonClasses =
  'inline-flex items-center justify-center gap-2 rounded-none px-5 py-3 text-sm tracking-wide no-underline transition-colors duration-200'

type ButtonVariant = keyof typeof variants

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
}

export function Button({ variant = 'primary', className, type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        buttonClasses,
        variants[variant],
        'disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
      {...props}
    />
  )
}

type ButtonLinkProps = LinkProps & {
  variant?: ButtonVariant
}

export function ButtonLink({ variant = 'primary', className, ...props }: ButtonLinkProps) {
  return <Link className={cn(buttonClasses, variants[variant], className)} {...props} />
}
