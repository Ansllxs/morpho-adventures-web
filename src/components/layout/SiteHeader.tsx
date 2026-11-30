import { Link, useLocation } from 'react-router'
import { brand } from '@/constants/brand'
import { MenuToggle } from '@/components/layout/MenuToggle'
import { NavigationList } from '@/components/layout/NavigationList'
import { Container } from '@/components/ui/Container'
import { useMenuState } from '@/hooks/useMenuState'
import type { NavigationItem } from '@/types/navigation'
import { cn } from '@/utils/cn'

type SiteHeaderProps = {
  items: readonly NavigationItem[]
  navigationLabel: string
  openLabel: string
  closeLabel: string
  brandTo: string
}

export function SiteHeader(props: SiteHeaderProps) {
  const location = useLocation()

  return <SiteHeaderBar key={location.pathname} {...props} />
}

function SiteHeaderBar({
  items,
  navigationLabel,
  openLabel,
  closeLabel,
  brandTo,
}: SiteHeaderProps) {
  const location = useLocation()
  const { isOpen, toggle, close } = useMenuState()
  const navigationId = 'site-navigation'

  return (
    <header className="relative border-b border-forest/15 bg-ivory">
      <Container className="py-5">
        <div className="flex items-center justify-between gap-8">
          <Link
            to={brandTo}
            aria-current={location.pathname === brandTo ? 'page' : undefined}
            className="font-heading text-2xl leading-none text-forest no-underline md:text-3xl"
          >
            {brand.name}
          </Link>
          <MenuToggle
            isOpen={isOpen}
            controls={navigationId}
            openLabel={openLabel}
            closeLabel={closeLabel}
            onToggle={toggle}
          />
          <NavigationList
            id={navigationId}
            label={navigationLabel}
            items={items}
            onNavigate={close}
            className={cn(
              'md:static md:block md:w-auto md:border-0 md:bg-transparent md:p-0',
              isOpen
                ? 'absolute inset-x-0 top-full z-20 block border-b border-forest/15 bg-ivory px-5 py-4'
                : 'hidden',
            )}
          />
        </div>
      </Container>
    </header>
  )
}
