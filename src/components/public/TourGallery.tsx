import { useEffect, useId, useRef, useState } from 'react'
import type { Photo } from '@/features/tours/catalog'
import { useLanguage } from '@/i18n/useLanguage'

type TourGalleryProps = {
  photos: Photo[]
  tourName: string
}

export function TourGallery({ photos, tourName }: TourGalleryProps) {
  const { t } = useLanguage()
  const [current, setCurrent] = useState(0)
  const [open, setOpen] = useState(false)
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const opener = openerRef.current
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
      if (event.key === 'ArrowRight') setCurrent((index) => (index + 1) % photos.length)
      if (event.key === 'ArrowLeft') {
        setCurrent((index) => (index - 1 + photos.length) % photos.length)
      }
    }

    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
      opener?.focus()
    }
  }, [open, photos.length])

  if (photos.length === 0) return null

  const featured = photos[current]

  return (
    <div>
      <ul className="columns-1 gap-3 sm:columns-2 lg:columns-3">
        {photos.map((photo, index) => (
          <li key={`${photo.src}-${index}`} className="mb-3 break-inside-avoid">
            <button
              ref={index === 0 ? openerRef : undefined}
              type="button"
              className="block w-full border border-forest/10 p-0"
              onClick={() => {
                setCurrent(index)
                setOpen(true)
              }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className="w-full object-cover"
                style={{ objectPosition: photo.position }}
              />
              <span className="sr-only">
                {t('gallery.open', { name: tourName, index: String(index + 1) })}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {open && featured ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <p id={titleId} className="sr-only">
            {t('gallery.dialog', {
              name: tourName,
              current: String(current + 1),
              total: String(photos.length),
            })}
          </p>
          <button
            ref={closeRef}
            type="button"
            className="absolute top-4 right-4 bg-ivory px-4 py-2 text-sm text-forest"
            onClick={() => setOpen(false)}
          >
            {t('gallery.close')}
          </button>
          {photos.length > 1 ? (
            <>
              <button
                type="button"
                className="absolute left-4 bg-ivory px-4 py-2 text-sm text-forest"
                onClick={() =>
                  setCurrent((index) => (index - 1 + photos.length) % photos.length)
                }
              >
                {t('gallery.previous')}
              </button>
              <button
                type="button"
                className="absolute right-4 bottom-4 bg-ivory px-4 py-2 text-sm text-forest sm:right-auto sm:bottom-auto sm:left-auto"
                onClick={() => setCurrent((index) => (index + 1) % photos.length)}
              >
                {t('gallery.next')}
              </button>
            </>
          ) : null}
          <img
            src={featured.src}
            alt={featured.alt}
            className="max-h-[85vh] max-w-[92vw] object-contain"
          />
          <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-ivory">
            {current + 1} / {photos.length}
          </p>
        </div>
      ) : null}
    </div>
  )
}
