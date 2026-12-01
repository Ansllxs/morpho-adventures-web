import { Link } from 'react-router'
import { publicRoutes } from '@/constants/routes'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { formatMoney, type Tour } from '@/features/tours/catalog'
import { categoryLabel, localizedPhoto, localizedTour } from '@/features/tours/localize'
import { photosFor } from '@/features/tours/photos'
import { useLanguage } from '@/i18n/useLanguage'

type TourCardProps = {
  tour: Tour
}

export function TourCard({ tour }: TourCardProps) {
  const { language, t } = useLanguage()
  const { categories } = usePublicCatalog()
  const view = localizedTour(tour, language)
  const source = tour.gallery ? tour.gallery[0] : photosFor(tour)[0] ?? tour.photo
  const photo = source ? localizedPhoto(source, language) : undefined
  const categoryRecord = categories.find((item) => item.id === tour.categoryId)
  const category = categoryRecord ? categoryLabel(categoryRecord, language) : ''

  return (
    <article className="flex h-full flex-col border border-forest/10 bg-ivory">
      <div className="aspect-[4/3] shrink-0 overflow-hidden bg-[#e4eadb]">
        {photo ? (
          <img
            src={photo.src}
            alt={photo.alt}
            className="h-full w-full object-cover"
            style={{ objectPosition: photo.position }}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <p className="flex h-full items-center px-4 text-sm text-forest">
            {t('photo.tourPending')}
          </p>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[0.6875rem] tracking-[0.14em] text-olive uppercase">{category}</p>
        <h2 className="mt-2 line-clamp-2 min-h-[3.5rem] text-[1.75rem] leading-tight">{view.name}</h2>
        <p className="mt-2 min-h-10 text-sm leading-5 text-forest">
          {tour.pricingOptions && tour.pricingOptions.length === 0 ? null : tour.price.mode === 'single' ? (
            formatMoney(tour.price.amount)
          ) : (
            <>
              {t('tours.single')} {formatMoney(tour.price.single)}
              <span className="text-charcoal/50"> · </span>
              {t('tours.double')} {formatMoney(tour.price.double)}
            </>
          )}
        </p>
        <p className="mt-2 line-clamp-2 min-h-11 text-sm leading-5 text-charcoal">{view.summary}</p>
        <Link
          to={publicRoutes.tour(tour.slug)}
          className="mt-4 inline-flex w-fit border border-forest/20 px-4 py-2.5 text-sm text-forest no-underline"
        >
          {t('tours.viewDetails')}
        </Link>
      </div>
    </article>
  )
}
