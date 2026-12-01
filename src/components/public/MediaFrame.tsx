import type { Photo } from '@/features/tours/catalog'
import { localizedAlt } from '@/features/tours/localize'
import { useLanguage } from '@/i18n/useLanguage'
import { cn } from '@/utils/cn'

type MediaFrameProps = {
  photo?: Photo
  pendingLabel: string
  className?: string
}

export function MediaFrame({ photo, pendingLabel, className }: MediaFrameProps) {
  const { language } = useLanguage()
  if (!photo) {
    return (
      <div className={cn('flex items-center bg-[#e4eadb] px-6 text-sm text-forest', className)}>
        <p>{pendingLabel}</p>
      </div>
    )
  }

  return (
    <img
      src={photo.src}
      alt={localizedAlt(photo.alt, language)}
      className={cn('h-full w-full object-cover', className)}
      style={{ objectPosition: photo.position }}
    />
  )
}
