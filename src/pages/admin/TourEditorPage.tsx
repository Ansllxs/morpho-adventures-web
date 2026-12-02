import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { FieldList } from '@/components/admin/FieldList'
import { PhotoManager, type EditablePhoto } from '@/components/admin/PhotoManager'
import { adminRoutes, publicRoutes } from '@/constants/routes'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { adminErrorText } from '@/features/admin/errors'
import { prepareImage, removeUnreferencedFiles, storagePath, uploadImage } from '@/features/admin/images'
import { slugify } from '@/features/admin/slug'
import {
  blankTour,
  loadAdminTour,
  loadAdminTourIndex,
  saveAdminTour,
  type AdminCopy,
  type AdminPhoto,
  type AdminPrice,
  type TourSaveInput,
} from '@/features/admin/tours'
import { useUnsavedChanges } from '@/features/admin/useUnsavedChanges'
import { activePrices, validateTourForm } from '@/features/tours/validation'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { cn } from '@/utils/cn'

type AdminTourEditorPageProps = {
  mode: 'create' | 'edit'
}

type Section = 'general' | 'detalles' | 'itinerario' | 'fotos' | 'preguntas' | 'publicacion'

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

function readNotice(state: unknown) {
  if (!state || typeof state !== 'object' || !('notice' in state)) return ''
  return typeof state.notice === 'string' ? state.notice : ''
}

function nextPriceCode(prices: AdminPrice[]) {
  const used = new Set(prices.map((price) => price.code))
  let index = prices.length + 1
  let code = `precio-${index}`
  while (used.has(code)) {
    index += 1
    code = `precio-${index}`
  }
  return code
}

function snapshotOf(input: {
  slug: string
  categoryId: string
  status: string
  featured: boolean
  sortOrder: number | null
  english: AdminCopy
  spanish: AdminCopy
  prices: AdminPrice[]
  photos: EditablePhoto[]
}) {
  return JSON.stringify({
    ...input,
    photos: input.photos.map((photo) => ({
      id: photo.id,
      altEn: photo.altEn,
      altEs: photo.altEs,
      storagePath: photo.storagePath,
      localSource: photo.localSource,
      objectPosition: photo.objectPosition,
      file: photo.file ? `${photo.file.name}:${photo.file.size}` : null,
    })),
  })
}

export function AdminTourEditorPage({ mode }: AdminTourEditorPageProps) {
  const { id } = useParams()
  return <TourEditor key={`${mode}:${id ?? 'new'}`} mode={mode} slug={id} />
}

function TourEditor({ mode, slug }: { mode: 'create' | 'edit'; slug?: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { reload } = usePublicCatalog()
  const [params, setParams] = useSearchParams()
  const requested = params.get('seccion')
  const section: Section = isSection(requested) ? requested : 'general'
  const [status, setLoadStatus] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading')
  const [loadError, setLoadError] = useState('')
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([])
  const [form, setForm] = useState<TourSaveInput>(blankTour)
  const [photos, setPhotos] = useState<EditablePhoto[]>([])
  const [slugLocked, setSlugLocked] = useState(mode === 'edit')
  const [baseline, setBaseline] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [notice, setNotice] = useState(() => readNotice(location.state))
  const [saving, setSaving] = useState(false)
  const title = mode === 'create' ? 'Nuevo tour' : 'Editar tour'
  useDocumentTitle(title)

  useEffect(() => {
    let active = true
    Promise.all([
      loadAdminTourIndex(),
      mode === 'edit' && slug ? loadAdminTour(slug) : Promise.resolve(null),
    ])
      .then(([index, tour]) => {
        if (!active) return
        setCategories(index.categories)
        if (mode === 'edit' && !tour) {
          setLoadStatus('missing')
          return
        }
        const initial = tour
          ? {
              id: tour.id,
              slug: tour.slug,
              categoryId: tour.categoryId,
              status: tour.status,
              featured: tour.featured,
              sortOrder: tour.sortOrder,
              english: tour.english,
              spanish: tour.spanish,
              prices: tour.prices,
              photos: tour.photos,
            }
          : blankTour()
        const editable = initial.photos.map((photo) => ({ ...photo, file: null, progress: null }))
        setForm(initial)
        setPhotos(editable)
        setBaseline(snapshotOf({ ...initial, photos: editable }))
        setLoadStatus('ready')
      })
      .catch((error: unknown) => {
        if (!active) return
        setLoadError(adminErrorText(error)[0] ?? 'No se pudo cargar el tour.')
        setLoadStatus('error')
      })
    return () => {
      active = false
    }
  }, [mode, slug])

  const currentSnapshot = snapshotOf({ ...form, photos })
  useUnsavedChanges(status === 'ready' && !saving && currentSnapshot !== baseline)

  function patch(partial: Partial<TourSaveInput>) {
    setForm((current) => ({ ...current, ...partial }))
  }

  function patchCopy(language: 'english' | 'spanish', partial: Partial<AdminCopy>) {
    setForm((current) => ({ ...current, [language]: { ...current[language], ...partial } }))
  }

  function changeEnglishName(value: string) {
    setForm((current) => ({
      ...current,
      english: { ...current.english, name: value },
      slug: slugLocked ? current.slug : slugify(value) || slugify(current.spanish.name) || current.slug,
    }))
  }

  function changeSpanishName(value: string) {
    setForm((current) => ({
      ...current,
      spanish: { ...current.spanish, name: value },
      slug:
        slugLocked || current.english.name.trim()
          ? current.slug
          : slugify(value) || current.slug,
    }))
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const prices = activePrices(form.prices)
    const nextSlug = form.slug || `borrador-${crypto.randomUUID().slice(0, 8)}`
    if (nextSlug !== form.slug) patch({ slug: nextSlug })
    const nextErrors = validateTourForm({
      slug: nextSlug,
      categoryId: form.categoryId,
      status: form.status,
      english: form.english,
      spanish: form.spanish,
      prices,
      photos,
    })
    setErrors(nextErrors)
    setNotice('')
    if (nextErrors.length > 0) return

    setSaving(true)
    const uploaded: string[] = []
    try {
      const ready: AdminPhoto[] = []
      for (const photo of photos) {
        if (!photo.file) {
          if (photo.storagePath || photo.localSource) ready.push(photo)
          continue
        }
        setPhotos((current) =>
          current.map((item) => (item.id === photo.id ? { ...item, progress: 0 } : item)),
        )
        const prepared = await prepareImage(photo.file)
        const path = storagePath(`tours/${form.id ?? 'nuevo'}`, prepared.extension)
        await uploadImage(path, prepared, (ratio) => {
          setPhotos((current) =>
            current.map((item) => (item.id === photo.id ? { ...item, progress: ratio } : item)),
          )
        })
        uploaded.push(path)
        ready.push({ ...photo, storagePath: path, previewUrl: photo.previewUrl })
      }

      const saved = await saveAdminTour({ ...form, slug: nextSlug, prices, photos: ready })
      const editable = ready.map((photo) => ({ ...photo, file: null, progress: null }))
      const nextForm = { ...form, id: form.id ?? saved.id, slug: nextSlug, prices, photos: ready }
      setForm(nextForm)
      setPhotos(editable)
      setBaseline(snapshotOf({ ...nextForm, photos: editable }))
      reload({ silent: true })
      const savedNotice = saved.storageWarning
        ? `El tour se guardó. ${saved.storageWarning}`
        : 'El tour se guardó.'
      setNotice(savedNotice)
      if (saved.id && (mode === 'create' || nextSlug !== slug)) {
        navigate(adminRoutes.tourEdit(nextSlug), { replace: true, state: { notice: savedNotice } })
      }
    } catch (error) {
      await removeUnreferencedFiles(uploaded).catch(() => undefined)
      setErrors(adminErrorText(error))
      setNotice('')
    } finally {
      setSaving(false)
      setPhotos((current) => current.map((photo) => ({ ...photo, progress: null })))
    }
  }

  if (status === 'loading') return <p className="text-sm">Cargando el tour…</p>
  if (status === 'error') {
    return (
      <div>
        <h1 className="text-5xl">{title}</h1>
        <p className="mt-4 text-sm">{loadError}</p>
      </div>
    )
  }
  if (status === 'missing') {
    return (
      <div>
        <h1 className="text-5xl">Tour no encontrado</h1>
        <p className="mt-3 text-sm">Este identificador no está en el catálogo.</p>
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
        {form.english.name || form.spanish.name ? `${form.spanish.name || form.english.name} · ` : ''}
        El precio, las fotografías y la publicación se comparten. Los textos van en español y en inglés.
        Un borrador puede guardarse incompleto.
      </p>
      <div className="mt-6 flex gap-5 overflow-x-auto border-b border-forest/10 text-sm">
        {sections.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setParams({ seccion: value })}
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
        <ul className="mt-4 border border-forest/15 px-4 py-3 text-sm" role="alert">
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
            <TextField id="tour-name-es" label="Nombre" value={form.spanish.name} onChange={changeSpanishName} />
            <TextArea id="tour-summary-es" label="Descripción corta" value={form.spanish.summary} onChange={(value) => patchCopy('spanish', { summary: value })} rows={3} />
            <TextArea id="tour-description-es" label="Descripción completa" value={form.spanish.description} onChange={(value) => patchCopy('spanish', { description: value })} rows={6} />
            <TextField id="tour-location-es" label="Ubicación" value={form.spanish.location} onChange={(value) => patchCopy('spanish', { location: value })} />
            <LocaleHeading>Inglés (EN)</LocaleHeading>
            <TextField id="tour-name" label="Nombre" value={form.english.name} onChange={changeEnglishName} />
            <label className="text-sm" htmlFor="tour-slug">
              Slug
              <input
                id="tour-slug"
                value={form.slug}
                onChange={(event) => {
                  setSlugLocked(true)
                  patch({
                    slug: event.target.value
                      .normalize('NFD')
                      .replace(/[\u0300-\u036f]/g, '')
                      .toLowerCase()
                      .replace(/[^a-z0-9-]+/g, '-'),
                  })
                }}
                onBlur={() => patch({ slug: slugify(form.slug) })}
                className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
              />
            </label>
            <label className="text-sm" htmlFor="tour-category">
              Categoría
              <select
                id="tour-category"
                value={form.categoryId}
                onChange={(event) => patch({ categoryId: event.target.value })}
                className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
              >
                <option value="">Seleccionar categoría</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <TextArea id="tour-summary" label="Descripción corta" value={form.english.summary} onChange={(value) => patchCopy('english', { summary: value })} rows={3} />
            <TextArea id="tour-description" label="Descripción completa" value={form.english.description} onChange={(value) => patchCopy('english', { description: value })} rows={6} />
            <TextField id="tour-location" label="Ubicación" value={form.english.location} onChange={(value) => patchCopy('english', { location: value })} />
            <LocaleHeading>Datos compartidos</LocaleHeading>
            <PriceFields
              prices={form.prices}
              onChange={(prices) => patch({ prices })}
            />
          </>
        ) : null}

        {section === 'detalles' ? (
          <>
            <LocaleHeading>Español (ES)</LocaleHeading>
            <DetailFields copy={form.spanish} onChange={(partial) => patchCopy('spanish', partial)} suffix="es" />
            <LocaleHeading>Inglés (EN)</LocaleHeading>
            <DetailFields copy={form.english} onChange={(partial) => patchCopy('english', partial)} suffix="en" />
          </>
        ) : null}

        {section === 'itinerario' ? (
          <>
            <LocaleHeading>Español (ES)</LocaleHeading>
            <EntryList
              entries={form.spanish.itinerary}
              onChange={(itinerary) => patchCopy('spanish', { itinerary })}
              addLabel="Añadir parada"
              emptyLabel="Todavía no hay paradas en español."
            />
            <LocaleHeading>Inglés (EN)</LocaleHeading>
            <EntryList
              entries={form.english.itinerary}
              onChange={(itinerary) => patchCopy('english', { itinerary })}
              addLabel="Añadir parada"
              emptyLabel="Todavía no hay paradas. Añade solo las que la agencia confirme."
            />
          </>
        ) : null}

        {section === 'fotos' ? <PhotoManager photos={photos} onChange={setPhotos} /> : null}

        {section === 'preguntas' ? (
          <>
            <LocaleHeading>Español (ES)</LocaleHeading>
            <FaqFields faqs={form.spanish.faqs} onChange={(faqs) => patchCopy('spanish', { faqs })} />
            <LocaleHeading>Inglés (EN)</LocaleHeading>
            <FaqFields faqs={form.english.faqs} onChange={(faqs) => patchCopy('english', { faqs })} />
          </>
        ) : null}

        {section === 'publicacion' ? (
          <>
            <label className="text-sm" htmlFor="publish-status">
              Estado
              <select
                id="publish-status"
                value={form.status}
                onChange={(event) => patch({ status: event.target.value as 'draft' | 'published' })}
                className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
              >
                <option value="draft">Borrador</option>
                <option value="published">Publicado</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(event) => patch({ featured: event.target.checked })}
              />
              Tour destacado
            </label>
            {form.slug ? (
              <Link
                to={publicRoutes.tour(form.slug)}
                className="w-fit border border-forest/20 px-4 py-3 text-sm text-forest no-underline"
              >
                Vista previa
              </Link>
            ) : (
              <p className="text-sm">Escribe un nombre para generar la vista previa.</p>
            )}
            <p className="text-sm leading-relaxed">
              Publicar exige nombre, descripciones, categoría, un precio válido y portada en los dos
              idiomas. Un tour publicado aparece en el sitio sin un nuevo despliegue. Un borrador no
              se muestra, tampoco si alguien abre su enlace.
            </p>
          </>
        ) : null}

        <button
          type="submit"
          disabled={saving}
          className="self-start bg-forest px-4 py-3 text-sm text-ivory disabled:opacity-60"
        >
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
      </form>
    </div>
  )
}

function PriceFields({ prices, onChange }: { prices: AdminPrice[]; onChange: (prices: AdminPrice[]) => void }) {
  return (
    <fieldset>
      <legend className="text-sm">Precios en USD</legend>
      <ul className="mt-3 flex flex-col gap-4">
        {prices.map((price, index) => (
          <li key={price.id} className="border border-forest/10 p-4">
            <TextField
              id={`price-es-${price.id}`}
              label="Etiqueta (ES)"
              value={price.labelEs}
              onChange={(value) =>
                onChange(prices.map((item) => (item.id === price.id ? { ...item, labelEs: value } : item)))
              }
            />
            <div className="mt-3">
              <TextField
                id={`price-en-${price.id}`}
                label="Etiqueta (EN)"
                value={price.labelEn}
                onChange={(value) =>
                  onChange(prices.map((item) => (item.id === price.id ? { ...item, labelEn: value } : item)))
                }
              />
            </div>
            <div className="mt-3">
              <TextField
                id={`price-amount-${price.id}`}
                label={`Precio ${index + 1} (USD)`}
                value={price.amount}
                onChange={(value) =>
                  onChange(prices.map((item) => (item.id === price.id ? { ...item, amount: value } : item)))
                }
              />
            </div>
            <button
              type="button"
              className="mt-3 text-sm text-forest"
              onClick={() => onChange(prices.filter((item) => item.id !== price.id))}
            >
              Quitar precio
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-4 border border-forest/20 px-3 py-2 text-sm text-forest"
        onClick={() =>
          onChange([
            ...prices,
            { id: crypto.randomUUID(), code: nextPriceCode(prices), amount: '', labelEn: '', labelEs: '' },
          ])
        }
      >
        Añadir precio
      </button>
    </fieldset>
  )
}

function DetailFields({
  copy,
  onChange,
  suffix,
}: {
  copy: AdminCopy
  onChange: (partial: Partial<AdminCopy>) => void
  suffix: string
}) {
  return (
    <>
      <TextField id={`duration-${suffix}`} label="Duración" value={copy.duration} onChange={(value) => onChange({ duration: value })} />
      <FieldList label="Horarios de salida" values={copy.departureTimes} onChange={(value) => onChange({ departureTimes: value })} addLabel="Añadir horario" placeholder="Por ejemplo, 8:00 am" />
      <TextField id={`difficulty-${suffix}`} label="Dificultad" value={copy.difficulty} onChange={(value) => onChange({ difficulty: value })} />
      <TextField id={`minimum-age-${suffix}`} label="Edad mínima" value={copy.minimumAge} onChange={(value) => onChange({ minimumAge: value })} />
      <TextField id={`group-size-${suffix}`} label="Cantidad mínima de personas" value={copy.minimumGroupSize} onChange={(value) => onChange({ minimumGroupSize: value })} />
      <TextField id={`transport-${suffix}`} label="Transporte" value={copy.transportation} onChange={(value) => onChange({ transportation: value })} />
      <TextField id={`meals-${suffix}`} label="Alimentación" value={copy.meals} onChange={(value) => onChange({ meals: value })} />
      <FieldList label="Destacados" values={copy.highlights} onChange={(value) => onChange({ highlights: value })} addLabel="Añadir destacado" placeholder="Un punto de la experiencia" />
      <FieldList label="Servicios incluidos" values={copy.included} onChange={(value) => onChange({ included: value })} addLabel="Añadir incluido" placeholder="Qué incluye la experiencia" />
      <FieldList label="Servicios no incluidos" values={copy.excluded} onChange={(value) => onChange({ excluded: value })} addLabel="Añadir no incluido" placeholder="Qué no incluye la experiencia" />
      <FieldList label="Qué llevar" values={copy.whatToBring} onChange={(value) => onChange({ whatToBring: value })} addLabel="Añadir artículo" placeholder="Equipo o ropa" />
      <FieldList label="Requisitos" values={copy.requirements} onChange={(value) => onChange({ requirements: value })} addLabel="Añadir requisito" placeholder="Condición para participar" />
      <TextArea id={`recommendations-${suffix}`} label="Recomendaciones" value={copy.recommendations} onChange={(value) => onChange({ recommendations: value })} rows={3} />
      <TextArea id={`important-${suffix}`} label="Información importante" value={copy.important} onChange={(value) => onChange({ important: value })} rows={3} />
    </>
  )
}

function LocaleHeading({ children }: { children: string }) {
  return <h2 className="mt-2 text-2xl text-forest">{children}</h2>
}

function TextField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="text-sm" htmlFor={id}>
      {label}
      <input id={id} value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3" />
    </label>
  )
}

function TextArea({ id, label, value, onChange, rows }: { id: string; label: string; value: string; onChange: (value: string) => void; rows: number }) {
  return (
    <label className="text-sm" htmlFor={id}>
      {label}
      <textarea id={id} value={value} rows={rows} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3" />
    </label>
  )
}

function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const next = index + direction
  if (next < 0 || next >= items.length) return items
  const copy = [...items]
  const [item] = copy.splice(index, 1)
  copy.splice(next, 0, item)
  return copy
}

function EntryList({
  entries,
  onChange,
  addLabel,
  emptyLabel,
}: {
  entries: AdminCopy['itinerary']
  onChange: (entries: AdminCopy['itinerary']) => void
  addLabel: string
  emptyLabel: string
}) {
  return (
    <div>
      {entries.length === 0 ? <p className="text-sm">{emptyLabel}</p> : null}
      <ul className="flex flex-col gap-4">
        {entries.map((entry, index) => (
          <li key={entry.id} className="border border-forest/10 p-4">
            <TextField id={`stop-title-${entry.id}`} label="Título" value={entry.title} onChange={(value) => onChange(entries.map((item) => (item.id === entry.id ? { ...item, title: value } : item)))} />
            <div className="mt-3">
              <TextArea id={`stop-detail-${entry.id}`} label="Detalle" value={entry.detail} rows={3} onChange={(value) => onChange(entries.map((item) => (item.id === entry.id ? { ...item, detail: value } : item)))} />
            </div>
            <div className="mt-3 flex gap-3 text-sm">
              <button type="button" onClick={() => onChange(moveItem(entries, index, -1))}>Subir</button>
              <button type="button" onClick={() => onChange(moveItem(entries, index, 1))}>Bajar</button>
              <button type="button" onClick={() => onChange(entries.filter((item) => item.id !== entry.id))}>Quitar</button>
            </div>
          </li>
        ))}
      </ul>
      <button type="button" className="mt-4 border border-forest/20 px-3 py-2 text-sm text-forest" onClick={() => onChange([...entries, { id: crypto.randomUUID(), title: '', detail: '' }])}>
        {addLabel}
      </button>
    </div>
  )
}

function FaqFields({ faqs, onChange }: { faqs: AdminCopy['faqs']; onChange: (faqs: AdminCopy['faqs']) => void }) {
  return (
    <div>
      {faqs.length === 0 ? <p className="text-sm">No hay preguntas. Cada tour tiene las suyas; no se comparte una lista fija.</p> : null}
      <ul className="flex flex-col gap-4">
        {faqs.map((item, index) => (
          <li key={item.id} className="border border-forest/10 p-4">
            <TextField id={`faq-q-${item.id}`} label="Pregunta" value={item.question} onChange={(value) => onChange(faqs.map((faq) => (faq.id === item.id ? { ...faq, question: value } : faq)))} />
            <div className="mt-3">
              <TextArea id={`faq-a-${item.id}`} label="Respuesta" value={item.answer} rows={3} onChange={(value) => onChange(faqs.map((faq) => (faq.id === item.id ? { ...faq, answer: value } : faq)))} />
            </div>
            <div className="mt-3 flex gap-3 text-sm">
              <button type="button" onClick={() => onChange(moveItem(faqs, index, -1))}>Subir</button>
              <button type="button" onClick={() => onChange(moveItem(faqs, index, 1))}>Bajar</button>
              <button type="button" onClick={() => onChange(faqs.filter((faq) => faq.id !== item.id))}>Quitar</button>
            </div>
          </li>
        ))}
      </ul>
      <button type="button" className="mt-4 border border-forest/20 px-3 py-2 text-sm text-forest" onClick={() => onChange([...faqs, { id: crypto.randomUUID(), question: '', answer: '' }])}>
        Añadir pregunta
      </button>
    </div>
  )
}
