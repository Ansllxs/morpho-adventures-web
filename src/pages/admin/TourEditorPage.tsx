import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { FieldList } from '@/components/admin/FieldList'
import { PhotoManager, type EditablePhoto } from '@/components/admin/PhotoManager'
import { adminRoutes } from '@/constants/routes'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { adminErrorText } from '@/features/admin/errors'
import { prepareImage, removeUnreferencedFiles, storagePath, uploadImage } from '@/features/admin/images'
import { blankPriceLabels, priceLabelChoice, priceLabelOptions, priceWithLabelChoice, resolvedPriceLabels } from '@/features/admin/priceLabels'
import {
  ageChoice,
  agePair,
  difficultyChoice,
  difficultyChoices,
  difficultyPair,
  mealChoice,
  mealOptions,
  mealPair,
  participantChoice,
  participantPair,
  sharedFacts,
  toggleMeal,
  transportChoice,
  transportChoices,
  transportPair,
} from '@/features/admin/tourFacts'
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

function snapshotOf(input: TourSaveInput, photos: EditablePhoto[]) {
  return JSON.stringify({
    ...input,
    photos: photos.map((photo) => ({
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
  const [language, setLanguage] = useState<'es' | 'en'>('es')
  const [status, setLoadStatus] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading')
  const [loadError, setLoadError] = useState('')
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([])
  const [form, setForm] = useState<TourSaveInput>(blankTour)
  const [photos, setPhotos] = useState<EditablePhoto[]>([])
  const [baseline, setBaseline] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [notice, setNotice] = useState(() => readNotice(location.state))
  const [saving, setSaving] = useState(false)
  const title = mode === 'create' ? 'Agregar tour' : 'Editar tour'
  useDocumentTitle(title)
  const copy = language === 'es' ? form.spanish : form.english
  const copyKey = language === 'es' ? 'spanish' : 'english'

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
              status: 'published' as const,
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
        setBaseline(snapshotOf(initial, editable))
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

  const currentSnapshot = snapshotOf(form, photos)
  useUnsavedChanges(status === 'ready' && !saving && currentSnapshot !== baseline)

  function patch(partial: Partial<TourSaveInput>) {
    setForm((current) => ({ ...current, ...partial }))
  }

  function patchCopy(partial: Partial<AdminCopy>) {
    setForm((current) => ({ ...current, [copyKey]: { ...current[copyKey], ...partial } }))
  }

  function patchFacts(spanish: Partial<AdminCopy>, english: Partial<AdminCopy>) {
    setForm((current) => ({
      ...current,
      spanish: { ...current.spanish, ...spanish },
      english: { ...current.english, ...english },
    }))
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const prices = activePrices(form.prices).map((price) => ({
      ...price,
      ...resolvedPriceLabels(price),
    }))
    const nextSlug =
      mode === 'edit' && form.slug
        ? form.slug
        : slugify(form.spanish.name) || slugify(form.english.name)
    const facts = sharedFacts(form.spanish, form.english)
    const nextErrors = validateTourForm({
      slug: nextSlug,
      categoryId: form.categoryId,
      status: 'published',
      english: { ...form.english, ...facts.english },
      spanish: { ...form.spanish, ...facts.spanish },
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
        setPhotos((current) => current.map((item) => (item.id === photo.id ? { ...item, progress: 0 } : item)))
        const prepared = await prepareImage(photo.file)
        const path = storagePath(`tours/${form.id ?? 'nuevo'}`, prepared.extension)
        await uploadImage(path, prepared, (ratio) => {
          setPhotos((current) => current.map((item) => (item.id === photo.id ? { ...item, progress: ratio } : item)))
        })
        uploaded.push(path)
        ready.push({ ...photo, storagePath: path, previewUrl: photo.previewUrl })
      }

      const saved = await saveAdminTour({
        ...form,
        spanish: { ...form.spanish, ...facts.spanish },
        english: { ...form.english, ...facts.english },
        slug: nextSlug,
        status: 'published',
        prices,
        photos: ready,
      })
      const editable = ready.map((photo) => ({ ...photo, file: null, progress: null }))
      const nextForm = {
        ...form,
        spanish: { ...form.spanish, ...facts.spanish },
        english: { ...form.english, ...facts.english },
        id: form.id ?? saved.id,
        slug: nextSlug,
        status: 'published' as const,
        prices,
        photos: ready,
      }
      setForm(nextForm)
      setPhotos(editable)
      setBaseline(snapshotOf(nextForm, editable))
      reload({ silent: true })
      const savedNotice = saved.storageWarning ? `El tour se guardó. ${saved.storageWarning}` : 'El tour se guardó y ya está visible en el sitio.'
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
        <Link to={adminRoutes.tours} className="mt-6 inline-flex text-forest">
          Volver a tours
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl" noValidate>
      <h1 className="text-5xl md:text-6xl">{title}</h1>
      <div className="mt-6 flex gap-2" role="tablist" aria-label="Idioma del contenido">
        <button
          type="button"
          role="tab"
          aria-selected={language === 'es'}
          className={cn('px-4 py-2 text-sm', language === 'es' ? 'bg-forest text-ivory' : 'border border-forest/20 text-forest')}
          onClick={() => setLanguage('es')}
        >
          Español
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={language === 'en'}
          className={cn('px-4 py-2 text-sm', language === 'en' ? 'bg-forest text-ivory' : 'border border-forest/20 text-forest')}
          onClick={() => setLanguage('en')}
        >
          Inglés
        </button>
      </div>
      {errors.length > 0 ? (
        <ul className="mt-4 border border-forest/15 px-4 py-3 text-sm" role="alert">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}
      {notice ? <p className="mt-4 border border-gold/50 px-4 py-3 text-sm">{notice}</p> : null}

      <section className="mt-8">
        <h2 className="text-3xl">Información general</h2>
        <div className="mt-4 flex flex-col gap-4">
          <TextField
            id="tour-name"
            label="Nombre del tour"
            value={copy.name}
            onChange={(value) => patchCopy({ name: value })}
            placeholder={language === 'es' ? 'Nombre que verá el visitante' : 'Name visitors will see'}
          />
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
          <TextArea
            id="tour-description"
            label="Descripción"
            value={copy.summary}
            onChange={(value) => patchCopy({ summary: value })}
            rows={5}
            placeholder={language === 'es' ? 'Describe la experiencia en pocas frases' : 'Describe the experience in a few sentences'}
          />
          <TextField
            id="tour-duration"
            label="Duración"
            value={copy.duration}
            onChange={(value) => patchCopy({ duration: value })}
            placeholder={language === 'es' ? 'Por ejemplo, 3 horas' : 'For example, 3 hours'}
          />
          <TextField
            id="tour-location"
            label="Ubicación"
            value={copy.location}
            onChange={(value) => patchCopy({ location: value })}
            placeholder={language === 'es' ? 'Por ejemplo, La Fortuna' : 'For example, La Fortuna'}
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">Precios</h2>
        <PriceFields prices={form.prices} onChange={(prices) => patch({ prices })} />
      </section>

      <section className="mt-10 flex flex-col gap-4">
        <h2 className="text-3xl">Detalles del tour</h2>
        <FieldList
          label="Servicios incluidos"
          values={copy.included}
          onChange={(included) => patchCopy({ included })}
          addLabel="Agregar incluido"
          placeholder={language === 'es' ? 'Por ejemplo, guía y transporte' : 'For example, guide and transportation'}
        />
        <TextArea
          id="tour-recommendations"
          label="Recomendaciones"
          value={copy.recommendations}
          onChange={(value) => patchCopy({ recommendations: value })}
          rows={3}
          placeholder={language === 'es' ? 'Por ejemplo, llegar 15 minutos antes' : 'For example, arrive 15 minutes early'}
        />
        <FieldList
          label="Qué llevar"
          values={copy.whatToBring}
          onChange={(whatToBring) => patchCopy({ whatToBring })}
          addLabel="Agregar"
          placeholder={language === 'es' ? 'Por ejemplo, zapatos cerrados' : 'For example, closed shoes'}
        />
      </section>

      <section className="mt-10">
        <h2 className="text-3xl">Fotografías</h2>
        <div className="mt-4">
          <PhotoManager photos={photos} onChange={setPhotos} />
        </div>
      </section>

      <details className="mt-10 border border-forest/10 p-4">
        <summary className="cursor-pointer text-lg text-forest">Información adicional</summary>
        <div className="mt-4 flex flex-col gap-4">
          <p className="text-sm text-charcoal/75">Las opciones se completan una sola vez. Los textos siguen el idioma seleccionado.</p>
          <FactSelect
            id="tour-difficulty"
            label="Nivel de dificultad"
            value={difficultyChoice(form.spanish.difficulty, form.english.difficulty)}
            legacy={form.spanish.difficulty.trim() || form.english.difficulty.trim()}
            options={difficultyChoices}
            emptyLabel="No especificado"
            onChange={(id) => {
              if (id === 'legacy') return
              const text = difficultyPair(id)
              patchFacts({ difficulty: text.es }, { difficulty: text.en })
            }}
          />
          <AgeField
            value={ageChoice(form.spanish.minimumAge, form.english.minimumAge)}
            legacy={form.spanish.minimumAge.trim() || form.english.minimumAge.trim()}
            onChange={(choice) => {
              if (choice === 'legacy') return
              const text = agePair(choice)
              patchFacts({ minimumAge: text.es }, { minimumAge: text.en })
            }}
          />
          <ParticipantsField
            value={participantChoice(form.spanish.minimumGroupSize, form.english.minimumGroupSize)}
            legacy={
              participantChoice(form.spanish.minimumGroupSize, form.english.minimumGroupSize) === 'legacy'
                ? [form.spanish.minimumGroupSize, form.english.minimumGroupSize].filter((item) => item.trim()).join(' / ')
                : ''
            }
            onChange={(value) => {
              const text = participantPair(value)
              patchFacts({ minimumGroupSize: text.es }, { minimumGroupSize: text.en })
            }}
          />
          <FactSelect
            id="tour-transport"
            label="Transporte"
            value={transportChoice(form.spanish.transportation, form.english.transportation)}
            legacy={form.spanish.transportation.trim() || form.english.transportation.trim()}
            options={transportChoices}
            emptyLabel="No especificado"
            onChange={(id) => {
              if (id === 'legacy') return
              const text = transportPair(id)
              patchFacts({ transportation: text.es }, { transportation: text.en })
            }}
          />
          <MealsField
            value={mealChoice(form.spanish.meals, form.english.meals)}
            legacy={[form.spanish.meals, form.english.meals].filter((item) => item.trim()).join(' / ')}
            onChange={(ids) => {
              const text = mealPair(ids)
              patchFacts({ meals: text.es }, { meals: text.en })
            }}
          />
          <TextArea
            id="tour-long-description"
            label="Descripción ampliada"
            value={copy.description}
            onChange={(value) => patchCopy({ description: value })}
            rows={5}
            placeholder={language === 'es' ? 'Detalles que no caben en la descripción principal' : 'Details that do not fit in the main description'}
          />
          <FieldList
            label="Lo mejor de la experiencia"
            values={copy.highlights}
            onChange={(highlights) => patchCopy({ highlights })}
            addLabel="Agregar"
            placeholder={language === 'es' ? 'Por ejemplo, caminata entre el bosque' : 'For example, a walk through the forest'}
          />
          <FieldList
            label="¿Qué no incluye el tour?"
            values={copy.excluded}
            onChange={(excluded) => patchCopy({ excluded })}
            addLabel="Agregar"
            placeholder={language === 'es' ? 'Por ejemplo, propinas' : 'For example, tips'}
          />
          <TextArea
            id="tour-important"
            label="Información importante"
            value={copy.important}
            onChange={(value) => patchCopy({ important: value })}
            rows={3}
            placeholder={language === 'es' ? 'Algo que el visitante deba saber antes de ir' : 'Something visitors should know before going'}
          />
          <FieldList
            label="Horarios de salida"
            values={copy.departureTimes}
            onChange={(departureTimes) => patchCopy({ departureTimes })}
            addLabel="Agregar horario"
            placeholder={language === 'es' ? 'Por ejemplo, 8:00 am' : 'For example, 8:00 am'}
          />
          <FieldList
            label="Requisitos"
            values={copy.requirements}
            onChange={(requirements) => patchCopy({ requirements })}
            addLabel="Agregar"
            placeholder={language === 'es' ? 'Por ejemplo, saber nadar' : 'For example, knowing how to swim'}
          />
          <EntryList language={language} entries={copy.itinerary} onChange={(itinerary) => patchCopy({ itinerary })} />
          <FaqFields language={language} faqs={copy.faqs} onChange={(faqs) => patchCopy({ faqs })} />
        </div>
      </details>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to={adminRoutes.tours} className="border border-forest/20 px-4 py-3 text-sm text-forest no-underline">
          Cancelar
        </Link>
        <button type="submit" disabled={saving} className="bg-forest px-4 py-3 text-sm text-ivory disabled:opacity-60">
          {saving ? 'Guardando…' : 'Guardar tour'}
        </button>
      </div>
    </form>
  )
}

function PriceFields({ prices, onChange }: { prices: AdminPrice[]; onChange: (prices: AdminPrice[]) => void }) {
  return (
    <div className="mt-4 flex flex-col gap-4">
      {prices.map((price, index) => (
        <div key={price.id} className="border border-forest/10 p-4">
          <TextField
            id={`price-amount-${price.id}`}
            label={index === 0 ? 'Precio (USD)' : `Precio adicional ${index} (USD)`}
            value={price.amount}
            onChange={(value) => onChange(prices.map((item) => (item.id === price.id ? { ...item, amount: value } : item)))}
          />
          <label className="mt-3 block text-sm" htmlFor={`price-label-${price.id}`}>
            Tipo de precio
            <select
              id={`price-label-${price.id}`}
              value={priceLabelChoice(price)}
              onChange={(event) =>
                onChange(prices.map((item) => (item.id === price.id ? priceWithLabelChoice(item, event.target.value) : item)))
              }
              className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
            >
              {priceLabelOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.es}
                </option>
              ))}
              {priceLabelChoice(price) === 'legacy' ? (
                <option value="legacy">{price.labelEs.trim() || price.labelEn.trim()}</option>
              ) : null}
            </select>
          </label>
          <button type="button" className="mt-3 text-sm text-forest" onClick={() => onChange(prices.filter((item) => item.id !== price.id))}>
            Quitar precio
          </button>
        </div>
      ))}
      <button
        type="button"
        className="w-fit border border-forest/20 px-3 py-2 text-sm text-forest"
        onClick={() =>
          onChange([
            ...prices,
            {
              id: crypto.randomUUID(),
              code: nextPriceCode(prices),
              amount: '',
              ...blankPriceLabels(),
            },
          ])
        }
      >
        Agregar precio
      </button>
    </div>
  )
}

function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}) {
  return (
    <label className="text-sm" htmlFor={id}>
      {label}
      <input
        id={id}
        value={value}
        placeholder={placeholder}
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
  placeholder,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  rows: number
  placeholder?: string
}) {
  return (
    <label className="text-sm" htmlFor={id}>
      {label}
      <textarea
        id={id}
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
      />
    </label>
  )
}

const selectClass = 'mt-2 w-full border border-forest/15 bg-ivory px-3 py-3'

function FactSelect({
  id,
  label,
  value,
  legacy,
  options,
  emptyLabel,
  onChange,
}: {
  id: string
  label: string
  value: string
  legacy: string
  options: { id: string; es: string }[]
  emptyLabel: string
  onChange: (id: string) => void
}) {
  return (
    <label className="text-sm" htmlFor={id}>
      {label}
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)} className={selectClass}>
        <option value="">{emptyLabel}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.es}
          </option>
        ))}
        {value === 'legacy' ? <option value="legacy">{legacy}</option> : null}
      </select>
    </label>
  )
}

function AgeField({ value, legacy, onChange }: { value: string; legacy: string; onChange: (value: string) => void }) {
  const ages = Array.from({ length: 99 }, (_, index) => String(index + 1))
  return (
    <label className="text-sm" htmlFor="tour-age">
      Edad mínima
      <select id="tour-age" value={value} onChange={(event) => onChange(event.target.value)} className={selectClass}>
        <option value="">No especificada</option>
        <option value="all">Todas las edades</option>
        {ages.map((age) => (
          <option key={age} value={age}>
            {age} {age === '1' ? 'año' : 'años'}
          </option>
        ))}
        {value === 'legacy' ? <option value="legacy">{legacy}</option> : null}
      </select>
    </label>
  )
}

function ParticipantsField({ value, legacy, onChange }: { value: string; legacy: string; onChange: (value: string) => void }) {
  const count = /^[1-9]\d*$/.test(value) ? Number(value) : 0
  return (
    <div>
      <p className="text-sm">Mínimo de participantes</p>
      {legacy ? <p className="mt-2 text-sm">{legacy}</p> : (
        <div className="mt-2 flex items-center gap-3">
          <button
            type="button"
            className="border border-forest/20 px-3 py-2 text-forest"
            aria-label="Reducir participantes"
            onClick={() => onChange(count > 1 ? String(count - 1) : '')}
          >
            −
          </button>
          <span className="min-w-28 text-sm">{count > 0 ? String(count) : 'Sin especificar'}</span>
          <button
            type="button"
            className="border border-forest/20 px-3 py-2 text-forest"
            aria-label="Aumentar participantes"
            onClick={() => onChange(String(count + 1))}
          >
            +
          </button>
        </div>
      )}
    </div>
  )
}

function MealsField({
  value,
  legacy,
  onChange,
}: {
  value: string[] | 'legacy'
  legacy: string
  onChange: (ids: string[]) => void
}) {
  const selected = value === 'legacy' ? [] : value
  return (
    <fieldset>
      <legend className="text-sm">Comidas y bebidas incluidas</legend>
      {value === 'legacy' ? <p className="mt-2 text-sm">{legacy}</p> : null}
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {mealOptions.map((option) => (
          <label key={option.id} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selected.includes(option.id)}
              onChange={() => onChange(toggleMeal(selected, option.id))}
            />
            {option.es}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function EntryList({ language, entries, onChange }: { language: 'es' | 'en'; entries: AdminCopy['itinerary']; onChange: (entries: AdminCopy['itinerary']) => void }) {
  return (
    <div>
      <p className="text-sm">Itinerario</p>
      <ul className="mt-2 flex flex-col gap-4">
        {entries.map((entry) => (
          <li key={entry.id} className="border border-forest/10 p-4">
            <TextField id={`stop-title-${entry.id}`} label="Título" value={entry.title} placeholder={language === 'es' ? 'Por ejemplo, Caminata' : 'For example, Walk'} onChange={(value) => onChange(entries.map((item) => (item.id === entry.id ? { ...item, title: value } : item)))} />
            <div className="mt-3">
              <TextArea id={`stop-detail-${entry.id}`} label="Detalle" value={entry.detail} rows={3} placeholder={language === 'es' ? 'Qué ocurre en esta parada' : 'What happens at this stop'} onChange={(value) => onChange(entries.map((item) => (item.id === entry.id ? { ...item, detail: value } : item)))} />
            </div>
            <button type="button" className="mt-3 text-sm text-forest" onClick={() => onChange(entries.filter((item) => item.id !== entry.id))}>
              Quitar
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="mt-4 border border-forest/20 px-3 py-2 text-sm text-forest" onClick={() => onChange([...entries, { id: crypto.randomUUID(), title: '', detail: '' }])}>
        Agregar parada
      </button>
    </div>
  )
}

function FaqFields({ language, faqs, onChange }: { language: 'es' | 'en'; faqs: AdminCopy['faqs']; onChange: (faqs: AdminCopy['faqs']) => void }) {
  return (
    <div>
      <p className="text-sm">Preguntas frecuentes</p>
      <ul className="mt-2 flex flex-col gap-4">
        {faqs.map((item) => (
          <li key={item.id} className="border border-forest/10 p-4">
            <TextField id={`faq-q-${item.id}`} label="Pregunta" value={item.question} placeholder={language === 'es' ? 'Por ejemplo, ¿A qué hora salimos?' : 'For example, What time do we leave?'} onChange={(value) => onChange(faqs.map((faq) => (faq.id === item.id ? { ...faq, question: value } : faq)))} />
            <div className="mt-3">
              <TextArea id={`faq-a-${item.id}`} label="Respuesta" value={item.answer} rows={3} placeholder={language === 'es' ? 'Respuesta breve' : 'A short answer'} onChange={(value) => onChange(faqs.map((faq) => (faq.id === item.id ? { ...faq, answer: value } : faq)))} />
            </div>
            <button type="button" className="mt-3 text-sm text-forest" onClick={() => onChange(faqs.filter((faq) => faq.id !== item.id))}>
              Quitar
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="mt-4 border border-forest/20 px-3 py-2 text-sm text-forest" onClick={() => onChange([...faqs, { id: crypto.randomUUID(), question: '', answer: '' }])}>
        Agregar pregunta
      </button>
    </div>
  )
}
