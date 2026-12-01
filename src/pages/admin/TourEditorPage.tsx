import { useMemo, useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { FieldList } from '@/components/admin/FieldList'
import { adminRoutes, publicRoutes } from '@/constants/routes'
import {
  categories,
  formatAmount,
  tourBySlug,
  type CategoryId,
  type ItineraryEntry,
  type Tour,
  type TourFaq,
} from '@/features/tours/catalog'
import type { TourLocaleFields } from '@/features/tours/locale'
import { photosFor } from '@/features/tours/photos'
import { validateTourDraft } from '@/features/tours/validation'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { cn } from '@/utils/cn'

type AdminTourEditorPageProps = {
  mode: 'create' | 'edit'
}

type Section = 'general' | 'detalles' | 'itinerario' | 'fotos' | 'preguntas' | 'publicacion'

type PhotoDraft = {
  id: string
  src: string
  alt: string
  altEs: string
}

type SpanishDraft = {
  name: string
  summary: string
  description: string
  location: string
  duration: string
  difficulty: string
  minimumAge: string
  minimumGroupSize: string
  transportation: string
  meals: string
  recommendations: string
  important: string
  departureTimes: string[]
  highlights: string[]
  included: string[]
  excluded: string[]
  whatToBring: string[]
  requirements: string[]
  itinerary: ItineraryEntry[]
  faqs: TourFaq[]
}

function spanishDraft(tour?: Tour): SpanishDraft {
  const copy: TourLocaleFields = tour?.translations?.es ?? {}
  return {
    name: copy.name ?? '',
    summary: copy.summary ?? '',
    description: copy.description ?? '',
    location: copy.location ?? '',
    duration: copy.duration ?? '',
    difficulty: copy.difficulty ?? '',
    minimumAge: copy.minimumAge ?? '',
    minimumGroupSize: copy.minimumGroupSize ?? '',
    transportation: copy.transportation ?? '',
    meals: copy.meals ?? '',
    recommendations: copy.recommendations ?? '',
    important: copy.important ?? '',
    departureTimes: [...(copy.departureTimes ?? [])],
    highlights: [...(copy.highlights ?? [])],
    included: [...(copy.included ?? [])],
    excluded: [...(copy.excluded ?? [])],
    whatToBring: copy.whatToBring?.length ? [...copy.whatToBring] : copy.bring ? [copy.bring] : [],
    requirements: [...(copy.requirements ?? [])],
    itinerary: copy.itinerary ? copy.itinerary.map((entry) => ({ ...entry })) : [],
    faqs: copy.faqs ? copy.faqs.map((item) => ({ ...item })) : [],
  }
}

const sections = [
  ['general', 'Información general'],
  ['detalles', 'Detalles de la experiencia'],
  ['itinerario', 'Itinerario'],
  ['fotos', 'Fotos'],
  ['preguntas', 'Preguntas frecuentes'],
  ['publicacion', 'Publicación'],
] as const

function isSection(value: string | null): value is Section {
  return sections.some(([id]) => id === value)
}

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const next = index + direction
  if (next < 0 || next >= items.length) return items
  const copy = [...items]
  const [item] = copy.splice(index, 1)
  copy.splice(next, 0, item)
  return copy
}

const pendingNotice =
  'Estos cambios se quedan en esta pantalla. Guardar, publicar, eliminar y subir las fotos al catálogo requiere conectar Supabase. No se ha guardado nada.'

export function AdminTourEditorPage({ mode }: AdminTourEditorPageProps) {
  const { id } = useParams()
  const tour = mode === 'edit' && id ? tourBySlug(id) : undefined
  const [params, setParams] = useSearchParams()
  const requested = params.get('seccion')
  const section: Section = isSection(requested) ? requested : 'general'
  const [name, setName] = useState(tour?.name ?? '')
  const [summary, setSummary] = useState(tour?.summary ?? '')
  const [description, setDescription] = useState(tour?.description ?? '')
  const [location, setLocation] = useState(tour?.location ?? '')
  const [categoryId, setCategoryId] = useState<CategoryId | ''>(tour?.categoryId ?? '')
  const [priceMode, setPriceMode] = useState<'single' | 'double'>(tour?.price.mode ?? 'single')
  const [singlePrice, setSinglePrice] = useState(
    tour
      ? formatAmount(tour.price.mode === 'single' ? tour.price.amount : tour.price.single)
      : '',
  )
  const [doublePrice, setDoublePrice] = useState(
    tour && tour.price.mode === 'double' ? formatAmount(tour.price.double) : '',
  )
  const [duration, setDuration] = useState(tour?.duration ?? '')
  const [difficulty, setDifficulty] = useState(tour?.difficulty ?? '')
  const [minimumAge, setMinimumAge] = useState(tour?.minimumAge ?? '')
  const [minimumGroupSize, setMinimumGroupSize] = useState(tour?.minimumGroupSize ?? '')
  const [transportation, setTransportation] = useState(tour?.transportation ?? '')
  const [meals, setMeals] = useState(tour?.meals ?? '')
  const [recommendations, setRecommendations] = useState(tour?.recommendations ?? '')
  const [important, setImportant] = useState(tour?.important ?? '')
  const [departureTimes, setDepartureTimes] = useState<string[]>([...(tour?.departureTimes ?? [])])
  const [highlights, setHighlights] = useState<string[]>([...(tour?.highlights ?? [])])
  const [included, setIncluded] = useState<string[]>([...(tour?.included ?? [])])
  const [excluded, setExcluded] = useState<string[]>([...(tour?.excluded ?? [])])
  const [whatToBring, setWhatToBring] = useState<string[]>(
    tour?.whatToBring?.length ? [...tour.whatToBring] : tour?.bring ? [tour.bring] : [],
  )
  const [requirements, setRequirements] = useState<string[]>([...(tour?.requirements ?? [])])
  const [itinerary, setItinerary] = useState<ItineraryEntry[]>(
    tour?.itinerary ? tour.itinerary.map((entry) => ({ ...entry })) : [],
  )
  const [faqs, setFaqs] = useState<TourFaq[]>(tour?.faqs ? tour.faqs.map((item) => ({ ...item })) : [])
  const [photos, setPhotos] = useState<PhotoDraft[]>(() =>
    tour
      ? photosFor(tour).map((photo, index) => ({
          id: `${tour.slug}-${index}`,
          src: photo.src,
          alt: photo.alt,
          altEs: '',
        }))
      : [],
  )
  const [status, setStatus] = useState<'draft' | 'published'>(
    tour?.published === false ? 'draft' : tour?.status === 'published' ? 'published' : 'draft',
  )
  const [featured, setFeatured] = useState(tour?.featured === true)
  const [errors, setErrors] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const [spanish, setSpanish] = useState(() => spanishDraft(tour))

  function setSpanishField<Key extends keyof SpanishDraft>(key: Key, value: SpanishDraft[Key]) {
    setSpanish((current) => ({ ...current, [key]: value }))
  }

  const title = mode === 'create' ? 'Nuevo tour' : 'Editar tour'
  useDocumentTitle(title)

  const slug = useMemo(
    () => (mode === 'edit' && tour ? tour.slug : slugify(name)),
    [mode, name, tour],
  )

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateTourDraft({
      name,
      nameEs: spanish.name,
      categoryId,
      summary,
      summaryEs: spanish.summary,
      description,
      location,
      priceMode,
      singlePrice,
      doublePrice,
      duration,
      difficulty,
      minimumAge,
      minimumGroupSize,
      transportation,
      meals,
      recommendations,
      important,
      departureTimes: departureTimes.map((value, index) => ({ id: String(index), value })),
      highlights: highlights.map((value, index) => ({ id: String(index), value })),
      included: included.map((value, index) => ({ id: String(index), value })),
      excluded: excluded.map((value, index) => ({ id: String(index), value })),
      whatToBring: whatToBring.map((value, index) => ({ id: String(index), value })),
      requirements: requirements.map((value, index) => ({ id: String(index), value })),
      itinerary: itinerary.map((entry) => ({
        id: entry.id,
        title: entry.title,
        detail: entry.detail ?? '',
      })),
      faqs,
    })
    setErrors(nextErrors)
    setNotice(nextErrors.length === 0 ? pendingNotice : '')
  }

  function openSection(next: Section) {
    setParams({ seccion: next })
  }

  if (mode === 'edit' && !tour) {
    return (
      <div>
        <h1 className="text-5xl">Tour no encontrado</h1>
        <p className="mt-3 text-sm">Este identificador no está en el catálogo de las referencias.</p>
        <Link to={adminRoutes.tours} className="mt-6 inline-flex text-forest">
          Volver a tours
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-5xl md:text-6xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed">
        {mode === 'edit' ? `${tour?.name} · ` : ''}
        El precio, las fotografías y la publicación se comparten. Los textos van en español y en
        inglés. Nada de esto se guarda hasta conectar Supabase.
      </p>
      <div className="mt-6 flex gap-5 overflow-x-auto border-b border-forest/10 text-sm">
        {sections.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => openSection(value)}
            className={cn(
              'shrink-0 pb-3',
              section === value
                ? 'text-forest underline decoration-gold underline-offset-8'
                : 'text-charcoal',
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {errors.length > 0 ? (
        <ul className="mt-4 border border-forest/15 px-4 py-3 text-sm">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}
      {notice ? <p className="mt-4 border border-gold/50 px-4 py-3 text-sm">{notice}</p> : null}

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-5" noValidate>
        {section === 'general' ? (
          <>
            <LocaleHeading>Español (ES)</LocaleHeading>
            <TextField id="tour-name-es" label="Nombre" value={spanish.name} onChange={(value) => setSpanishField('name', value)} />
            <TextArea id="tour-summary-es" label="Descripción corta" value={spanish.summary} onChange={(value) => setSpanishField('summary', value)} rows={3} />
            <TextArea id="tour-description-es" label="Descripción completa" value={spanish.description} onChange={(value) => setSpanishField('description', value)} rows={6} />
            <TextField id="tour-location-es" label="Ubicación" value={spanish.location} onChange={(value) => setSpanishField('location', value)} />
            <LocaleHeading>Inglés (EN)</LocaleHeading>
            <TextField id="tour-name" label="Nombre" value={name} onChange={setName} />
            <label className="text-sm" htmlFor="tour-slug">
              Slug
              <input
                id="tour-slug"
                value={slug}
                readOnly
                className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
              />
            </label>
            <label className="text-sm" htmlFor="tour-category">
              Categoría
              <select
                id="tour-category"
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value as CategoryId | '')}
                className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
              >
                <option value="">Seleccionar categoría</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.translations?.es?.name ?? category.name}
                  </option>
                ))}
              </select>
            </label>
            <TextArea id="tour-summary" label="Descripción corta" value={summary} onChange={setSummary} rows={3} />
            <TextArea
              id="tour-description"
              label="Descripción completa"
              value={description}
              onChange={setDescription}
              rows={6}
            />
            <TextField id="tour-location" label="Ubicación" value={location} onChange={setLocation} />
            <LocaleHeading>Datos compartidos</LocaleHeading>
            <label className="text-sm" htmlFor="price-mode">
              Variantes de precio
              <select
                id="price-mode"
                value={priceMode}
                onChange={(event) => setPriceMode(event.target.value as 'single' | 'double')}
                className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
              >
                <option value="single">Una tarifa</option>
                <option value="double">Individual y doble</option>
              </select>
            </label>
            <TextField
              id="single-price"
              label={priceMode === 'double' ? 'Precio individual (USD)' : 'Precio (USD)'}
              value={singlePrice}
              onChange={setSinglePrice}
            />
            {priceMode === 'double' ? (
              <TextField
                id="double-price"
                label="Precio doble (USD)"
                value={doublePrice}
                onChange={setDoublePrice}
              />
            ) : null}
          </>
        ) : null}

        {section === 'detalles' ? (
          <>
            <LocaleHeading>Español (ES)</LocaleHeading>
            <TextField id="duration-es" label="Duración" value={spanish.duration} onChange={(value) => setSpanishField('duration', value)} />
            <FieldList label="Horarios de salida" values={spanish.departureTimes} onChange={(value) => setSpanishField('departureTimes', value)} addLabel="Añadir horario" placeholder="Por ejemplo, 8:00 am" />
            <TextField id="difficulty-es" label="Dificultad" value={spanish.difficulty} onChange={(value) => setSpanishField('difficulty', value)} />
            <TextField id="minimum-age-es" label="Edad mínima" value={spanish.minimumAge} onChange={(value) => setSpanishField('minimumAge', value)} />
            <TextField id="group-size-es" label="Cantidad mínima de personas" value={spanish.minimumGroupSize} onChange={(value) => setSpanishField('minimumGroupSize', value)} />
            <TextField id="transport-es" label="Transporte" value={spanish.transportation} onChange={(value) => setSpanishField('transportation', value)} />
            <TextField id="meals-es" label="Alimentación" value={spanish.meals} onChange={(value) => setSpanishField('meals', value)} />
            <FieldList label="Destacados" values={spanish.highlights} onChange={(value) => setSpanishField('highlights', value)} addLabel="Añadir destacado" placeholder="Un punto de la experiencia" />
            <FieldList label="Servicios incluidos" values={spanish.included} onChange={(value) => setSpanishField('included', value)} addLabel="Añadir incluido" placeholder="Qué incluye la experiencia" />
            <FieldList label="Servicios no incluidos" values={spanish.excluded} onChange={(value) => setSpanishField('excluded', value)} addLabel="Añadir no incluido" placeholder="Qué no incluye la experiencia" />
            <FieldList label="Qué llevar" values={spanish.whatToBring} onChange={(value) => setSpanishField('whatToBring', value)} addLabel="Añadir artículo" placeholder="Equipo o ropa" />
            <FieldList label="Requisitos" values={spanish.requirements} onChange={(value) => setSpanishField('requirements', value)} addLabel="Añadir requisito" placeholder="Condición para participar" />
            <TextArea id="recommendations-es" label="Recomendaciones" value={spanish.recommendations} onChange={(value) => setSpanishField('recommendations', value)} rows={3} />
            <TextArea id="important-es" label="Información importante" value={spanish.important} onChange={(value) => setSpanishField('important', value)} rows={3} />
            <LocaleHeading>Inglés (EN)</LocaleHeading>
            <TextField id="duration" label="Duración" value={duration} onChange={setDuration} />
            <FieldList
              label="Horarios de salida"
              values={departureTimes}
              onChange={setDepartureTimes}
              addLabel="Añadir horario"
              placeholder="Por ejemplo, 8:00 am"
            />
            <TextField id="difficulty" label="Dificultad" value={difficulty} onChange={setDifficulty} />
            <TextField id="minimum-age" label="Edad mínima" value={minimumAge} onChange={setMinimumAge} />
            <TextField
              id="group-size"
              label="Cantidad mínima de personas"
              value={minimumGroupSize}
              onChange={setMinimumGroupSize}
            />
            <TextField id="transport" label="Transporte" value={transportation} onChange={setTransportation} />
            <TextField id="meals" label="Alimentación" value={meals} onChange={setMeals} />
            <FieldList
              label="Destacados"
              values={highlights}
              onChange={setHighlights}
              addLabel="Añadir destacado"
              placeholder="Un punto de la experiencia"
            />
            <FieldList
              label="Servicios incluidos"
              values={included}
              onChange={setIncluded}
              addLabel="Añadir incluido"
              placeholder="Qué incluye la experiencia"
            />
            <FieldList
              label="Servicios no incluidos"
              values={excluded}
              onChange={setExcluded}
              addLabel="Añadir no incluido"
              placeholder="Qué no incluye la experiencia"
            />
            <FieldList
              label="Qué llevar"
              values={whatToBring}
              onChange={setWhatToBring}
              addLabel="Añadir artículo"
              placeholder="Equipo o ropa"
            />
            <FieldList
              label="Requisitos"
              values={requirements}
              onChange={setRequirements}
              addLabel="Añadir requisito"
              placeholder="Condición para participar"
            />
            <TextArea
              id="recommendations"
              label="Recomendaciones"
              value={recommendations}
              onChange={setRecommendations}
              rows={3}
            />
            <TextArea
              id="important"
              label="Información importante"
              value={important}
              onChange={setImportant}
              rows={3}
            />
          </>
        ) : null}

        {section === 'itinerario' ? (
          <>
            <LocaleHeading>Español (ES)</LocaleHeading>
            <EntryList
              entries={spanish.itinerary}
              onChange={(value) => setSpanishField('itinerary', value)}
              addLabel="Añadir parada"
              emptyLabel="Todavía no hay paradas en español."
              create={() => ({ id: crypto.randomUUID(), title: '', detail: '' })}
            />
            <LocaleHeading>Inglés (EN)</LocaleHeading>
            <EntryList
              entries={itinerary}
              onChange={setItinerary}
              addLabel="Añadir parada"
              emptyLabel="Todavía no hay paradas. Añade solo las que la agencia confirme."
              create={() => ({ id: crypto.randomUUID(), title: '', detail: '' })}
            />
          </>
        ) : null}

        {section === 'fotos' ? (
          <PhotoFields photos={photos} onChange={setPhotos} />
        ) : null}

        {section === 'preguntas' ? (
          <>
            <LocaleHeading>Español (ES)</LocaleHeading>
            <FaqFields faqs={spanish.faqs} onChange={(value) => setSpanishField('faqs', value)} />
            <LocaleHeading>Inglés (EN)</LocaleHeading>
            <FaqFields faqs={faqs} onChange={setFaqs} />
          </>
        ) : null}

        {section === 'publicacion' ? (
          <>
            <label className="text-sm" htmlFor="publish-status">
              Estado
              <select
                id="publish-status"
                value={status}
                onChange={(event) => setStatus(event.target.value as 'draft' | 'published')}
                className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
              >
                <option value="draft">Borrador</option>
                <option value="published">Publicado</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={featured}
                onChange={(event) => setFeatured(event.target.checked)}
              />
              Tour destacado
            </label>
            {slug ? (
              <Link
                to={publicRoutes.tour(slug)}
                className="w-fit border border-forest/20 px-4 py-3 text-sm text-forest no-underline"
              >
                Vista previa
              </Link>
            ) : (
              <p className="text-sm">Escribe un nombre para generar la vista previa.</p>
            )}
            <p className="text-sm leading-relaxed">
              Publicar o despublicar todavía no cambia el sitio. Esa acción queda pendiente de
              Supabase. Los tours actuales siguen visibles con la información oficial que ya existe.
            </p>
          </>
        ) : null}

        <button type="submit" className="self-start bg-forest px-4 py-3 text-sm text-ivory">
          Revisar ficha
        </button>
      </form>
    </div>
  )
}

function LocaleHeading({ children }: { children: string }) {
  return <h2 className="mt-2 text-2xl text-forest">{children}</h2>
}

function TextField({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <label className="text-sm" htmlFor={id}>
      {label}
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
      />
    </label>
  )
}

function TextArea({
  id,
  label,
  value,
  onChange,
  rows,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  rows: number
}) {
  return (
    <label className="text-sm" htmlFor={id}>
      {label}
      <textarea
        id={id}
        value={value}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
      />
    </label>
  )
}

function EntryList({
  entries,
  onChange,
  addLabel,
  emptyLabel,
  create,
}: {
  entries: ItineraryEntry[]
  onChange: (entries: ItineraryEntry[]) => void
  addLabel: string
  emptyLabel: string
  create: () => ItineraryEntry
}) {
  return (
    <div>
      {entries.length === 0 ? <p className="text-sm">{emptyLabel}</p> : null}
      <ul className="flex flex-col gap-4">
        {entries.map((entry, index) => (
          <li key={entry.id} className="border border-forest/10 p-4">
            <label className="block text-sm">
              Título
              <input
                value={entry.title}
                onChange={(event) =>
                  onChange(
                    entries.map((item) =>
                      item.id === entry.id ? { ...item, title: event.target.value } : item,
                    ),
                  )
                }
                className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
              />
            </label>
            <label className="mt-3 block text-sm">
              Detalle
              <textarea
                value={entry.detail ?? ''}
                rows={3}
                onChange={(event) =>
                  onChange(
                    entries.map((item) =>
                      item.id === entry.id ? { ...item, detail: event.target.value } : item,
                    ),
                  )
                }
                className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
              />
            </label>
            <div className="mt-3 flex gap-3 text-sm">
              <button type="button" onClick={() => onChange(moveItem(entries, index, -1))}>
                Subir
              </button>
              <button type="button" onClick={() => onChange(moveItem(entries, index, 1))}>
                Bajar
              </button>
              <button
                type="button"
                onClick={() => onChange(entries.filter((item) => item.id !== entry.id))}
              >
                Quitar
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-4 border border-forest/20 px-3 py-2 text-sm text-forest"
        onClick={() => onChange([...entries, create()])}
      >
        {addLabel}
      </button>
    </div>
  )
}

function FaqFields({ faqs, onChange }: { faqs: TourFaq[]; onChange: (faqs: TourFaq[]) => void }) {
  return (
    <div>
      {faqs.length === 0 ? (
        <p className="text-sm">No hay preguntas. Cada tour tiene las suyas; no se comparte una lista fija.</p>
      ) : null}
      <ul className="flex flex-col gap-4">
        {faqs.map((item, index) => (
          <li key={item.id} className="border border-forest/10 p-4">
            <label className="block text-sm">
              Pregunta
              <input
                value={item.question}
                onChange={(event) =>
                  onChange(
                    faqs.map((faq) =>
                      faq.id === item.id ? { ...faq, question: event.target.value } : faq,
                    ),
                  )
                }
                className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
              />
            </label>
            <label className="mt-3 block text-sm">
              Respuesta
              <textarea
                value={item.answer}
                rows={3}
                onChange={(event) =>
                  onChange(
                    faqs.map((faq) =>
                      faq.id === item.id ? { ...faq, answer: event.target.value } : faq,
                    ),
                  )
                }
                className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
              />
            </label>
            <div className="mt-3 flex gap-3 text-sm">
              <button type="button" onClick={() => onChange(moveItem(faqs, index, -1))}>
                Subir
              </button>
              <button type="button" onClick={() => onChange(moveItem(faqs, index, 1))}>
                Bajar
              </button>
              <button type="button" onClick={() => onChange(faqs.filter((faq) => faq.id !== item.id))}>
                Quitar
              </button>
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-4 border border-forest/20 px-3 py-2 text-sm text-forest"
        onClick={() => onChange([...faqs, { id: crypto.randomUUID(), question: '', answer: '' }])}
      >
        Añadir pregunta
      </button>
    </div>
  )
}

function PhotoFields({
  photos,
  onChange,
}: {
  photos: PhotoDraft[]
  onChange: (photos: PhotoDraft[]) => void
}) {
  return (
    <div>
      <p className="text-sm leading-relaxed">
        La primera foto es la portada. Puedes reordenarla. Elegir archivos solo crea una vista
        previa en el navegador; la carga real requiere Supabase Storage.
      </p>
      <label className="mt-4 inline-flex cursor-pointer bg-forest px-4 py-3 text-sm text-ivory">
        Añadir fotos
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(event) => {
            const files = [...(event.target.files ?? [])]
            onChange([
              ...photos,
              ...files.map((file) => ({
                id: crypto.randomUUID(),
                src: URL.createObjectURL(file),
                alt: file.name,
                altEs: '',
              })),
            ])
            event.target.value = ''
          }}
        />
      </label>
      <ul className="mt-4 flex flex-col gap-3">
        {photos.map((photo, index) => (
          <li key={photo.id} className="flex gap-4 border border-forest/10 p-3">
            <img src={photo.src} alt="" className="h-16 w-24 object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-sm">{index === 0 ? 'Portada' : `Foto ${index + 1}`}</p>
              <label className="mt-2 block text-sm">
                Texto alternativo (ES)
                <input
                  value={photo.altEs}
                  onChange={(event) =>
                    onChange(
                      photos.map((item) =>
                        item.id === photo.id ? { ...item, altEs: event.target.value } : item,
                      ),
                    )
                  }
                  className="mt-1 w-full border border-forest/15 bg-ivory px-3 py-2"
                />
              </label>
              <label className="mt-2 block text-sm">
                Texto alternativo (EN)
                <input
                  value={photo.alt}
                  onChange={(event) =>
                    onChange(
                      photos.map((item) =>
                        item.id === photo.id ? { ...item, alt: event.target.value } : item,
                      ),
                    )
                  }
                  className="mt-1 w-full border border-forest/15 bg-ivory px-3 py-2"
                />
              </label>
              <div className="mt-2 flex flex-wrap gap-3 text-sm">
                <button type="button" onClick={() => onChange(moveItem(photos, index, -1))}>
                  Subir
                </button>
                <button type="button" onClick={() => onChange(moveItem(photos, index, 1))}>
                  Bajar
                </button>
                <button
                  type="button"
                  onClick={() => onChange(photos.filter((item) => item.id !== photo.id))}
                >
                  Quitar
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
