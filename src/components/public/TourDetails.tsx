import { useState } from 'react'
import { Link } from 'react-router'
import { TourGallery } from '@/components/public/TourGallery'
import { WhatsAppLink } from '@/components/public/WhatsAppLink'
import { publicRoutes } from '@/constants/routes'
import { formatMoney, type Tour } from '@/features/tours/catalog'
import { tourSections } from '@/features/tours/content'
import { tourInquiryMessage } from '@/features/settings/whatsapp'

type TourDetailsProps = {
  tour: Tour
}

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function TourDetails({ tour }: TourDetailsProps) {
  const content = tourSections(tour)
  const [optionId, setOptionId] = useState<string>()
  const selected = content.prices.find((option) => option.id === optionId)
  const message = tourInquiryMessage(tour, selected && content.prices.length > 1 ? selected.label : undefined)

  return (
    <article>
      <section className="grid lg:min-h-[36rem] lg:grid-cols-[minmax(0,1.2fr)_minmax(22rem,0.8fr)]">
        <div className="relative min-h-72 bg-forest sm:min-h-96 lg:min-h-full">
          {content.cover ? (
            <img
              src={content.cover.src}
              alt={content.cover.alt}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ objectPosition: content.cover.position }}
              fetchPriority="high"
              decoding="async"
            />
          ) : null}
        </div>
        <div className="flex flex-col justify-center bg-forest px-6 py-10 text-ivory sm:px-10 lg:px-12 lg:py-14">
          <Link to={publicRoutes.tours} className="text-sm text-ivory no-underline">
            ← Back to tours
          </Link>
          <p className="mt-8 flex items-center gap-3 text-xs tracking-[0.16em] text-gold uppercase">
            <span className="h-px w-8 bg-gold" aria-hidden="true" />
            {content.category}
            {content.location ? ` · ${content.location}` : ''}
          </p>
          <h1 className="mt-4 text-5xl text-ivory md:text-6xl lg:text-7xl">{tour.name}</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/90">{tour.summary}</p>
          <div className="mt-8">
            {content.prices.length > 1 ? (
              <fieldset>
                <legend className="text-sm text-ivory/80">Price in USD</legend>
                <ul className="mt-3 space-y-2">
                  {content.prices.map((option) => (
                    <li key={option.id}>
                      <label className="flex items-baseline justify-between gap-4 text-base">
                        <span className="inline-flex items-center gap-2">
                          <input
                            type="radio"
                            name={`${tour.id}-price`}
                            checked={optionId === option.id}
                            onChange={() => setOptionId(option.id)}
                          />
                          {option.label}
                        </span>
                        <span>{formatMoney(option.amount)}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
            ) : (
              <p className="text-2xl">{formatMoney(content.prices[0]?.amount ?? 0)}</p>
            )}
          </div>
          <WhatsAppLink
            message={message}
            className="mt-8 inline-flex w-fit bg-ivory px-6 py-3.5 text-base text-forest no-underline"
          >
            Book on WhatsApp
          </WhatsAppLink>
        </div>
      </section>

      {content.facts.length > 0 ? (
        <dl className="grid border-b border-forest/10 sm:grid-cols-2 lg:grid-cols-4">
          {content.facts.map((fact) => (
            <div key={fact.label} className="border-t border-forest/10 px-6 py-4">
              <dt className="text-xs tracking-[0.14em] text-olive uppercase">{fact.label}</dt>
              <dd className="mt-1 text-base text-forest">{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {content.links.length > 1 ? (
        <nav aria-label="On this page" className="border-b border-forest/10">
          <ul className="flex gap-6 overflow-x-auto px-6 py-4 text-sm">
            {content.links.map((link) => (
              <li key={link.id} className="shrink-0">
                <a
                  href={`#${link.id}`}
                  className="text-forest no-underline"
                  onClick={(event) => {
                    event.preventDefault()
                    scrollToSection(link.id)
                  }}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <div className="mx-auto max-w-[1600px] px-[clamp(1.25rem,2.5vw,3.5rem)] py-12 lg:py-16">
        {content.narrative.length > 0 ? (
          <section id="overview" className="scroll-mt-[var(--header-height)] max-w-3xl">
            <h2 className="text-4xl md:text-5xl">The Experience</h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed">
              {content.narrative.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            {content.highlights.length > 0 ? (
              <ul className="mt-6 space-y-2 border-l border-gold pl-4">
                {content.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : null}
            {content.recommendations ? (
              <p className="mt-6 leading-relaxed">
                <span className="text-forest">Recommendations. </span>
                {content.recommendations}
              </p>
            ) : null}
          </section>
        ) : null}

        {content.itinerary.length > 0 ? (
          <section id="itinerary" className="scroll-mt-[var(--header-height)] mt-14 max-w-3xl">
            <h2 className="text-4xl md:text-5xl">Itinerary</h2>
            <ol className="mt-6 space-y-5">
              {content.itinerary.map((entry, index) => (
                <li key={entry.id} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3">
                  <span className="font-heading text-2xl text-gold">{index + 1}</span>
                  <div>
                    <h3 className="text-2xl">{entry.title}</h3>
                    {entry.detail ? <p className="mt-1 leading-relaxed">{entry.detail}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {content.included.length > 0 || content.excluded.length > 0 ? (
          <section id="included" className="scroll-mt-[var(--header-height)] mt-14 grid gap-10 lg:grid-cols-2">
            {content.included.length > 0 ? (
              <div>
                <h2 className="text-4xl">What's included</h2>
                <ul className="mt-4 space-y-2">
                  {content.included.map((item) => (
                    <li key={item} className="border-b border-forest/10 py-2">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {content.excluded.length > 0 ? (
              <div>
                <h2 className="text-4xl">What's not included</h2>
                <ul className="mt-4 space-y-2">
                  {content.excluded.map((item) => (
                    <li key={item} className="border-b border-forest/10 py-2">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        ) : null}

        {content.bring.length > 0 ? (
          <section id="bring" className="scroll-mt-[var(--header-height)] mt-14 max-w-3xl">
            <h2 className="text-4xl">What to bring</h2>
            <ul className="mt-4 space-y-2">
              {content.bring.map((item) => (
                <li key={item} className="border-b border-forest/10 py-2">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {content.requirements.length > 0 ? (
          <section className="mt-14 max-w-3xl">
            <h2 className="text-4xl">Requirements</h2>
            <ul className="mt-4 space-y-2">
              {content.requirements.map((item) => (
                <li key={item} className="border-b border-forest/10 py-2">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {content.important ? (
          <section className="mt-14 max-w-3xl">
            <h2 className="text-4xl">Important information</h2>
            <p className="mt-4 leading-relaxed">{content.important}</p>
          </section>
        ) : null}

        {content.photos.length > 0 ? (
          <section id="gallery" className="scroll-mt-[var(--header-height)] mt-14">
            <h2 className="text-4xl md:text-5xl">Gallery</h2>
            <div className="mt-6">
              <TourGallery photos={content.photos} tourName={tour.name} />
            </div>
          </section>
        ) : null}

        {content.faqs.length > 0 ? (
          <section id="faqs" className="scroll-mt-[var(--header-height)] mt-14 max-w-3xl">
            <h2 className="text-4xl md:text-5xl">Frequently asked questions</h2>
            <div className="mt-4 border-t border-forest/10">
              {content.faqs.map((item) => (
                <details key={item.id} className="border-b border-forest/10 py-3">
                  <summary className="cursor-pointer text-lg text-forest">{item.question}</summary>
                  <p className="pt-3 leading-relaxed">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-16 border border-forest/10 bg-forest px-6 py-10 text-ivory md:px-10">
          <h2 className="text-4xl text-ivory md:text-5xl">Ready to book {tour.name}?</h2>
          <p className="mt-3 max-w-xl text-ivory/85">
            Send a message and we will reply with availability. Nothing is reserved until you
            confirm it on WhatsApp.
          </p>
          {selected && content.prices.length > 1 ? (
            <p className="mt-4 text-sm text-ivory/80">Selected option: {selected.label}</p>
          ) : null}
          <WhatsAppLink
            message={message}
            className="mt-6 inline-flex bg-ivory px-6 py-3.5 text-base text-forest no-underline"
          >
            Book on WhatsApp
          </WhatsAppLink>
        </section>
      </div>
    </article>
  )
}
