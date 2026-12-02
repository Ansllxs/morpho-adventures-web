import { logo } from '@/features/media/publicImages'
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
        src={logo.src}
        srcSet={logo.srcSet}
        sizes="80px"
        width={logo.width}
        height={logo.height}
        alt="Morpho Adventures, tours and concierge, La Fortuna, Costa Rica"
        className={cn(
          'w-auto object-contain object-left',
          imageClassName ?? 'h-40 md:h-44',
        )}
      />
    </Link>
  )
}
