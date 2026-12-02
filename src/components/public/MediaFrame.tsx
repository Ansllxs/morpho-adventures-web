import { useState } from 'react'
import type { Photo } from '@/features/tours/catalog'
import { localizedAlt } from '@/features/tours/localize'
import { useLanguage } from '@/i18n/useLanguage'
import { cn } from '@/utils/cn'

type MediaFrameProps = {
  photo?: Photo & { srcSet?: string; width?: number; height?: number }
  pendingLabel: string
  className?: string
  priority?: boolean
  sizes?: string
}

export function MediaFrame({ photo, pendingLabel, className, priority = false, sizes }: MediaFrameProps) {
  const { language } = useLanguage()
  const [failed, setFailed] = useState(false)
  if (!photo || failed) {
    return (
      <div className={cn('flex items-center bg-[#e4eadb] px-6 text-sm text-forest', className)}>
        <p>{pendingLabel}</p>
      </div>
    )
  }

  return (
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={photo.srcSet ? sizes : undefined}
      width={photo.width}
      height={photo.height}
      alt={localizedAlt(photo.alt, language)}
      className={cn('h-full w-full object-cover', className)}
      style={{ objectPosition: photo.position }}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setFailed(true)}
    />
  )
}
