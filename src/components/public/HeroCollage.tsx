import { useEffect, useRef, useState } from 'react'
import { localizedAlt } from '@/features/tours/localize'
import { useLanguage } from '@/i18n/useLanguage'
import arenalSunset from '@/assets/tours/arenal.png'
import atvJungleMaleku from '@/assets/tours/atv-jungle-maleku.jpg'
import bridgeHero from '@/assets/tours/bridge-hero.png'
import discoveryAdventure from '@/assets/tours/discovery-adventure.jpg'
import hangingBridges from '@/assets/tours/hanging-bridges.jpg'
import malekuGallery from '@/assets/tours/maleku-gallery.jpg'
import frogLeaf from '@/assets/tours/portada-1-ranita-de-ojos-rojos.png'
import arenalPanorama from '@/assets/tours/portada-2-panorama-de-arenal.jpg'
import frogStem from '@/assets/tours/portada-2-ranita-en-un-tallo.png'
import jacamar from '@/assets/tours/portada-3-ave-de-rio-celeste.jpg'
import forestVolcano from '@/assets/tours/portada-3-bosque-al-pie-del-volcan.jpg'
import rioWater from '@/assets/tours/portada-3-rio-celeste.png'
import safariPortada from '@/assets/tours/portada-3-safari-float.jpg'
import bridgesWalk from '@/assets/tours/portada-4-puentes-colgantes.jpg'
import rioAerial from '@/assets/tours/portada-4-vista-aerea-de-rio-celeste.jpg'
import raftingClass from '@/assets/tours/rafting-class-iiiii.jpg'
import raftingHero from '@/assets/tours/rafting-hero.jpg'
import rioCeleste from '@/assets/tours/rio-celeste.png'

const SPEED = 64

const photos = [
  { src: arenalSunset, alt: 'Arenal volcano at sunset', position: '54% center' },
  { src: frogLeaf, alt: 'Red-eyed tree frog on a leaf', position: '66% center' },
  { src: rioCeleste, alt: 'Waterfall pouring into turquoise water', position: '72% center' },
  { src: raftingHero, alt: 'Rafters paddling through a rapid', position: 'center 42%' },
  { src: forestVolcano, alt: 'Forest below a clouded volcano', position: '58% center' },
  { src: jacamar, alt: 'Bird perched above the river', position: 'center center' },
  { src: bridgesWalk, alt: 'Visitor walking a hanging bridge', position: 'center center' },
  { src: rioWater, alt: 'Turquoise water of Río Celeste', position: 'center center' },
  { src: frogStem, alt: 'Red-eyed tree frog holding a stem', position: '34% center' },
  { src: atvJungleMaleku, alt: 'ATV crossing a muddy track', position: 'center 42%' },
  { src: rioAerial, alt: 'Aerial view of the Río Celeste waterfall', position: 'center center' },
  { src: safariPortada, alt: 'Safari float on the river', position: 'center 42%' },
  { src: bridgeHero, alt: 'Hanging bridge through the forest', position: 'center center' },
  { src: raftingClass, alt: 'Rafting team in whitewater', position: 'center 42%' },
  { src: discoveryAdventure, alt: 'Arenal rising behind a tropical garden', position: 'center 32%' },
  { src: malekuGallery, alt: 'Riders on ATVs along a forest trail', position: 'center center' },
  { src: hangingBridges, alt: 'Visitors crossing a hanging bridge', position: 'center center' },
  { src: arenalPanorama, alt: 'Wide view of Arenal and the surrounding hills', position: 'center 48%' },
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
      {photos.slice(0, 3).map((photo) => (
        <link key={photo.src} rel="preload" as="image" href={photo.src} fetchPriority="high" />
      ))}
      <div ref={trackRef} className="flex w-max will-change-transform">
        {loop.map((photo, photoIndex) => {
          const duplicate = photoIndex >= photos.length
          const eager = !duplicate && photoIndex < 6
          return (
            <div
              key={`${photo.alt}-${photoIndex}`}
              className="w-[calc((100cqw+var(--hero-gap))/var(--hero-visible))] shrink-0 pr-[var(--hero-gap)]"
              aria-hidden={duplicate ? true : undefined}
            >
              <img
                src={photo.src}
                alt={duplicate ? '' : localizedAlt(photo.alt, language)}
                draggable={false}
                decoding="async"
                loading={eager ? 'eager' : 'lazy'}
                fetchPriority={photoIndex < 3 ? 'high' : 'auto'}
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
