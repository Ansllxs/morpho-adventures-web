import { useEffect, useRef, useState } from 'react'
import { localizedAlt } from '@/features/tours/localize'
import { useLanguage } from '@/i18n/useLanguage'
import {
  arenal,
  arenalPanorama,
  atv,
  bridgeHero,
  bridgesWalk,
  discovery,
  forestVolcano,
  frogLeaf,
  frogStem,
  hanging,
  jacamar,
  maleku,
  raftingClass,
  raftingHero,
  rioAerial,
  rioCeleste,
  rioWater,
  safari,
} from '@/features/media/publicImages'

const SPEED = 64
const HERO_SIZES = '(min-width: 1024px) 20vw, (min-width: 640px) 34vw, 100vw'

const photos = [
  { image: arenal, alt: 'Arenal volcano at sunset', position: '54% center' },
  { image: frogLeaf, alt: 'Red-eyed tree frog on a leaf', position: '66% center' },
  { image: rioCeleste, alt: 'Waterfall pouring into turquoise water', position: '72% center' },
  { image: raftingHero, alt: 'Rafters paddling through a rapid', position: 'center 42%' },
  { image: forestVolcano, alt: 'Forest below a clouded volcano', position: '58% center' },
  { image: jacamar, alt: 'Bird perched above the river', position: 'center center' },
  { image: bridgesWalk, alt: 'Visitor walking a hanging bridge', position: 'center center' },
  { image: rioWater, alt: 'Turquoise water of Río Celeste', position: 'center center' },
  { image: frogStem, alt: 'Red-eyed tree frog holding a stem', position: '34% center' },
  { image: atv, alt: 'ATV crossing a muddy track', position: 'center 42%' },
  { image: rioAerial, alt: 'Aerial view of the Río Celeste waterfall', position: 'center center' },
  { image: safari, alt: 'Safari float on the river', position: 'center 42%' },
  { image: bridgeHero, alt: 'Hanging bridge through the forest', position: 'center center' },
  { image: raftingClass, alt: 'Rafting team in whitewater', position: 'center 42%' },
  { image: discovery, alt: 'Arenal rising behind a tropical garden', position: 'center 32%' },
  { image: maleku, alt: 'Riders on ATVs along a forest trail', position: 'center center' },
  { image: hanging, alt: 'Visitors crossing a hanging bridge', position: 'center center' },
  { image: arenalPanorama, alt: 'Wide view of Arenal and the surrounding hills', position: 'center 48%' },
]

const loop = [...photos, ...photos]

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function HeroCollage() {
  const { language, t } = useLanguage()
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const offsetRef = useRef(0)
  const pointerHoldRef = useRef(false)
  const focusHoldRef = useRef(false)
  const draggingRef = useRef(false)
  const [reduced, setReduced] = useState(prefersReducedMotion)
  const reducedRef = useRef(reduced)

  useEffect(() => {
    reducedRef.current = reduced
  }, [reduced])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReduced(media.matches)
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    let distance = track.scrollWidth / 2
    let last = performance.now()
    let frame = 0

    const measure = () => {
      distance = track.scrollWidth / 2
      if (distance > 0) offsetRef.current %= distance
    }
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    measure()

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const hold =
        reducedRef.current ||
        pointerHoldRef.current ||
        draggingRef.current ||
        focusHoldRef.current
      if (!hold && distance > 0) {
        offsetRef.current = (offsetRef.current + SPEED * dt) % distance
        track.style.transform = `translate3d(${-offsetRef.current}px,0,0)`
      } else if (reducedRef.current) {
        offsetRef.current = 0
        track.style.transform = 'translate3d(0,0,0)'
      }
      frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)

    return () => {
      observer.disconnect()
      window.cancelAnimationFrame(frame)
    }
  }, [])

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const viewport = viewportRef.current
    if (!viewport) return
    viewport.dataset.dragX = String(event.clientX)
    viewport.dataset.dragOffset = String(offsetRef.current)
    viewport.dataset.dragging = '0'
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!viewport || !track || viewport.dataset.dragX == null) return
    const dx = event.clientX - Number(viewport.dataset.dragX)
    if (viewport.dataset.dragging !== '1') {
      if (Math.abs(dx) < 8) return
      viewport.dataset.dragging = '1'
      draggingRef.current = true
      viewport.setPointerCapture(event.pointerId)
    }
    const distance = track.scrollWidth / 2
    if (distance <= 0) return
    const next = Number(viewport.dataset.dragOffset) - dx
    offsetRef.current = ((next % distance) + distance) % distance
    track.style.transform = `translate3d(${-offsetRef.current}px,0,0)`
  }

  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    const viewport = viewportRef.current
    if (!viewport) return
    if (viewport.dataset.dragging === '1' && viewport.hasPointerCapture(event.pointerId)) {
      viewport.releasePointerCapture(event.pointerId)
    }
    draggingRef.current = false
    delete viewport.dataset.dragX
    delete viewport.dataset.dragOffset
    delete viewport.dataset.dragging
  }

  return (
    <div
      ref={viewportRef}
      className="relative min-w-0 touch-pan-y overflow-hidden @container [--hero-gap:0.875rem] [--hero-visible:1] sm:[--hero-visible:3]"
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label={t('home.carousel')}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') pointerHoldRef.current = true
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') pointerHoldRef.current = false
        endDrag(event)
      }}
      onFocusCapture={(event) => {
        focusHoldRef.current =
          event.target === event.currentTarget && event.currentTarget.matches(':focus-visible')
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          focusHoldRef.current = false
        }
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <link
        rel="preload"
        as="image"
        href={photos[0].image.src}
        imageSrcSet={photos[0].image.srcSet}
        imageSizes={HERO_SIZES}
        fetchPriority="high"
      />
      <div ref={trackRef} className="flex w-max will-change-transform">
        {loop.map((photo, photoIndex) => {
          const duplicate = photoIndex >= photos.length
          const eager = !duplicate && photoIndex < 2
          return (
            <div
              key={`${photo.alt}-${photoIndex}`}
              className="w-[calc((100cqw+var(--hero-gap))/var(--hero-visible))] shrink-0 pr-[var(--hero-gap)]"
              aria-hidden={duplicate ? true : undefined}
            >
              <img
                src={photo.image.src}
                srcSet={photo.image.srcSet}
                sizes={HERO_SIZES}
                width={photo.image.width}
                height={photo.image.height}
                alt={duplicate ? '' : localizedAlt(photo.alt, language)}
                draggable={false}
                decoding="async"
                loading={eager ? 'eager' : 'lazy'}
                fetchPriority={photoIndex === 0 ? 'high' : 'auto'}
                className="h-96 w-full rounded-lg object-cover sm:h-[26rem] lg:h-[clamp(30rem,36vw,34rem)] xl:h-[clamp(35.25rem,calc(100svh-var(--header-height)-8rem),40.5rem)]"
                style={{ objectPosition: photo.position }}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
