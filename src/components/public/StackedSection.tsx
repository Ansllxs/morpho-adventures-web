import { useLayoutEffect, useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/utils/cn'

const STACK = '(min-width: 48rem)'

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

function coverTarget(wrapper: HTMLElement) {
  const next = wrapper.nextElementSibling
  if (next instanceof HTMLElement && next.dataset.stackCover === 'true') return next
  if (next) return null
  const footer = document.querySelector('footer')
  if (footer instanceof HTMLElement && footer.dataset.stackCover === 'true') return footer
  return null
}

function useStackedHold(active: boolean) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const spacerRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const node = sectionRef.current
    const spacer = spacerRef.current
    if (!node || !spacer || !active) return

    const apply = () => {
      const next = coverTarget(node.parentElement ?? node)
      const stack = window.matchMedia(STACK).matches

      if (!stack) {
        node.style.top = ''
        spacer.style.height = ''
        if (next) next.style.marginTop = ''
        return
      }

      const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 0
      const height = node.offsetHeight
      const stickyTop = Math.min(headerHeight, window.innerHeight - height)
      const viewportRoom = Math.max(0, window.innerHeight - headerHeight)
      const incoming = next?.offsetHeight ?? viewportRoom
      const reveal = Math.max(0, Math.round(Math.min(height, viewportRoom, incoming)))

      node.style.top = `${Math.round(stickyTop)}px`
      spacer.style.height = `${reveal}px`
      if (next) next.style.marginTop = reveal ? `-${reveal}px` : ''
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
      const next = coverTarget(node.parentElement ?? node)
      if (next) next.style.marginTop = ''
    }
  }, [active])

  return { sectionRef, spacerRef }
}

function useMobileRise(active: boolean) {
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = wrapperRef.current
    if (!node || !active) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const wide = window.matchMedia(STACK)
    if (reduce.matches || wide.matches) return

    node.style.opacity = '0'
    node.style.transform = 'translateY(1.25rem)'
    node.style.transition = 'opacity 700ms ease, transform 700ms ease'

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        node.style.opacity = '1'
        node.style.transform = 'none'
        observer.disconnect()
      },
      { threshold: 0.01 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [active])

  return wrapperRef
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
  const wrapperRef = useMobileRise(!reduced)

  return (
    <div
      ref={wrapperRef}
      className={cn(
        'relative',
        overHero && 'md:-mt-[calc(100svh-var(--header-height))] motion-reduce:md:mt-0',
      )}
      data-stack-cover={cover && !reduced ? 'true' : undefined}
      style={{ zIndex }}
    >
      <div ref={sectionRef} className={cn(pin && 'md:sticky md:top-[var(--header-height)]', className)}>
        {children}
      </div>
      {pin ? <div ref={spacerRef} aria-hidden="true" className="hidden md:block" /> : null}
    </div>
  )
}
