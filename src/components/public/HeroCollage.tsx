import { useEffect, useState } from 'react'
import { heroSlides } from '@/features/tours/catalog'
import { cn } from '@/utils/cn'

export function HeroCollage() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const slide = heroSlides[index] ?? heroSlides[0]

  useEffect(() => {
    if (paused) {
      return
    }
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % heroSlides.length)
    }, 7000)
    return () => window.clearInterval(timer)
  }, [paused])

  if (!slide) {
    return null
  }

  function show(next: number) {
    const count = heroSlides.length
    setIndex((next + count) % count)
  }

  return (
    <div>
      <div className="relative">
        <button
          type="button"
          aria-label="Previous photos"
          onClick={() => show(index - 1)}
          className="absolute top-1/2 left-0 z-10 hidden h-10 w-10 -translate-x-1/2 -translate-y-1/2 border border-forest/15 bg-ivory text-forest md:grid md:place-items-center"
        >
          ‹
        </button>
        <div className="grid grid-cols-2 gap-2 md:hidden">
          {slide.panels.map((panel) => (
            <img
              key={panel.alt}
              src={panel.src}
              alt={panel.alt}
              className="aspect-[3/4] w-full object-cover"
              style={{ objectPosition: panel.position }}
            />
          ))}
        </div>
        <div className="relative hidden h-[460px] md:block lg:h-[640px] xl:h-[720px]">
          {slide.panels.map((panel, panelIndex) => (
            <div
              key={panel.alt}
              className="absolute top-0 h-full overflow-hidden"
              style={{
                width: '31%',
                left: `${panelIndex * 23}%`,
                clipPath: 'polygon(16% 0, 100% 0, 84% 100%, 0 100%)',
              }}
            >
              <img
                src={panel.src}
                alt={panel.alt}
                className="h-full w-full object-cover"
                style={{ objectPosition: panel.position }}
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          aria-label="Next photos"
          onClick={() => show(index + 1)}
          className="absolute top-1/2 right-0 z-10 hidden h-10 w-10 translate-x-1/2 -translate-y-1/2 border border-forest/15 bg-ivory text-forest md:grid md:place-items-center"
        >
          ›
        </button>
      </div>
      <div className="mt-5 flex items-center justify-center gap-4 text-sm text-forest">
        <div className="flex gap-2" role="tablist" aria-label="Photo sets">
          {heroSlides.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={itemIndex === index}
              aria-label={`Photo set ${itemIndex + 1}`}
              onClick={() => setIndex(itemIndex)}
              className={cn(
                'h-2.5 w-2.5 rounded-full border border-forest',
                itemIndex === index ? 'bg-forest' : 'bg-transparent',
              )}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          className="tracking-wide"
        >
          {paused ? 'Play' : 'Pause'}
        </button>
      </div>
    </div>
  )
}
