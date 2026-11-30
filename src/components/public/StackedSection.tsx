import { useLayoutEffect, useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/utils/cn'

const DESKTOP = '(min-width: 80rem)'

type StackedSectionProps = {
  children: ReactNode
  className?: string
  zIndex: number
  overHero?: boolean
  cover?: boolean
  hold?: boolean
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReduced(media.matches)
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])

  return reduced
}

function contentExtent(node: HTMLElement) {
  const top = node.getBoundingClientRect().top
  let bottom = 0
  for (const el of node.querySelectorAll('h1, h2, h3, p, a, img, li')) {
    bottom = Math.max(bottom, el.getBoundingClientRect().bottom - top)
  }
  return bottom
}

function useStackedHold(active: boolean) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const spacerRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const node = sectionRef.current
    const spacer = spacerRef.current
    if (!node || !spacer || !active) return

    const apply = () => {
      const next = node.parentElement?.nextElementSibling
      const desktop = window.matchMedia(DESKTOP).matches

      if (!desktop) {
        node.style.top = ''
        spacer.style.height = ''
        if (next instanceof HTMLElement && next.dataset.stackCover === 'true') next.style.marginTop = ''
        return
      }

      const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 0
      const height = node.offsetHeight
      const stickyTop = Math.min(headerHeight, window.innerHeight - height)
      const docTop = node.getBoundingClientRect().top + window.scrollY
      const remaining =
        document.documentElement.scrollHeight - window.innerHeight - Math.max(0, docTop - stickyTop)
      const viewportRoom = Math.max(0, window.innerHeight - headerHeight)
      let reveal = Math.min(height, viewportRoom)

      if (reveal > remaining) {
        const slack = Math.max(0, height - contentExtent(node))
        reveal = Math.min(remaining, slack)
      }

      reveal = Math.max(0, Math.round(reveal))
      node.style.top = `${Math.round(stickyTop)}px`
      spacer.style.height = `${reveal}px`

      if (next instanceof HTMLElement && next.dataset.stackCover === 'true') {
        next.style.marginTop = reveal ? `-${reveal}px` : ''
      }
    }

    apply()
    const observer = new ResizeObserver(apply)
    observer.observe(node)
    window.addEventListener('resize', apply)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', apply)
      node.style.top = ''
      spacer.style.height = ''
      const next = node.parentElement?.nextElementSibling
      if (next instanceof HTMLElement && next.dataset.stackCover === 'true') next.style.marginTop = ''
    }
  }, [active])

  return { sectionRef, spacerRef }
}

export function StackedSection({
  children,
  className,
  zIndex,
  overHero = false,
  cover = false,
  hold = false,
}: StackedSectionProps) {
  const reduced = usePrefersReducedMotion()
  const pin = hold && !reduced
  const { sectionRef, spacerRef } = useStackedHold(pin)

  return (
    <div
      className={cn('relative', overHero && 'xl:-mt-[calc(100svh-var(--header-height))]')}
      data-stack-cover={cover && !reduced ? 'true' : undefined}
      style={{ zIndex }}
    >
      <div ref={sectionRef} className={cn(pin && 'xl:sticky xl:top-[var(--header-height)]', className)}>
        {children}
      </div>
      {pin ? <div ref={spacerRef} aria-hidden="true" className="hidden xl:block" /> : null}
    </div>
  )
}
