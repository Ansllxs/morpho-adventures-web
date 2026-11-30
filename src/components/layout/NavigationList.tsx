import { NavLink } from 'react-router'
import type { NavigationItem } from '@/types/navigation'
import { cn } from '@/utils/cn'

type NavigationListProps = {
  id: string
  label: string
  items: readonly NavigationItem[]
  className?: string
  onNavigate?: () => void
}

export function NavigationList({ id, label, items, className, onNavigate }: NavigationListProps) {
  return (
    <nav id={id} aria-label={label} className={className}>
      <ul className="flex flex-col gap-1 md:flex-row md:items-center md:gap-8">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end ?? false}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'inline-block py-2 text-sm tracking-wide text-charcoal no-underline transition-colors duration-200 hover:text-forest',
                  isActive &&
                    'text-forest underline decoration-gold decoration-1 underline-offset-8',
                )
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
