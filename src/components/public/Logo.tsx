import lockup from '@/assets/logos/morpho-lockup.png'
import { publicRoutes } from '@/constants/routes'
import { cn } from '@/utils/cn'
import { Link } from 'react-router'

type LogoProps = {
  className?: string
  imageClassName?: string
  to?: string
}

export function Logo({ className, imageClassName, to = publicRoutes.home }: LogoProps) {
  return (
    <Link to={to} className={cn('inline-flex shrink-0', className)}>
      <img
        src={lockup}
        width={709}
        height={760}
        alt="Morpho Adventures, tours and concierge, La Fortuna, Costa Rica"
        className={cn(
          'w-auto object-contain object-left',
          imageClassName ?? 'h-40 md:h-44',
        )}
      />
    </Link>
  )
}
