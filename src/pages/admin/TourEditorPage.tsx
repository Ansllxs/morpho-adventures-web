import { useMemo, useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { MediaFrame } from '@/components/public/MediaFrame'
import { adminRoutes, publicRoutes } from '@/constants/routes'
import { categories, formatAmount, tourBySlug, type CategoryId } from '@/features/tours/catalog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { cn } from '@/utils/cn'

type AdminTourEditorPageProps = {
  mode: 'create' | 'edit'
}

type Section = 'ficha' | 'fotos' | 'publicacion'

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function isSection(value: string | null): value is Section {
  return value === 'ficha' || value === 'fotos' || value === 'publicacion'
}

export function AdminTourEditorPage({ mode }: AdminTourEditorPageProps) {
  const { id } = useParams()
  const tour = mode === 'edit' && id ? tourBySlug(id) : undefined
  const [params, setParams] = useSearchParams()
  const requested = params.get('seccion')
  const section: Section = mode === 'create' ? 'ficha' : isSection(requested) ? requested : 'ficha'
  const [name, setName] = useState(tour?.name ?? '')
  const [summary, setSummary] = useState(tour?.summary ?? '')
  const [bring, setBring] = useState(tour?.bring ?? '')
  const [categoryId, setCategoryId] = useState<CategoryId | ''>(tour?.categoryId ?? '')
  const [priceMode, setPriceMode] = useState<'single' | 'double'>(tour?.price.mode ?? 'single')
  const [singlePrice, setSinglePrice] = useState(
    tour
      ? formatAmount(tour.price.mode === 'single' ? tour.price.amount : tour.price.single)
      : '0.00',
  )
  const [doublePrice, setDoublePrice] = useState(
    tour && tour.price.mode === 'double' ? formatAmount(tour.price.double) : '0.00',
  )
  const [altText, setAltText] = useState(tour?.photo?.alt ?? '')

  const title =
    mode === 'create'
      ? 'Nuevo tour'
      : section === 'fotos'
        ? 'Fotos del tour'
        : section === 'publicacion'
          ? 'Publicación'
          : 'Editar tour'
  useDocumentTitle(title)

  const slug = useMemo(
    () => (mode === 'edit' && tour ? tour.slug : slugify(name)),
    [mode, name, tour],
  )

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
  }

  function openSection(next: Section) {
    setParams({ seccion: next })
  }

  if (mode === 'edit' && !tour) {
    return (
      <div>
        <h1 className="text-5xl">Tour no encontrado</h1>
        <p className="mt-3 text-sm">
          Este identificador no está en el catálogo de las referencias.
        </p>
        <Link to={adminRoutes.tours} className="mt-6 inline-flex text-forest">
          Volver a tours
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-5xl md:text-6xl">{title}</h1>
      {mode === 'create' ? (
        <p className="mt-3 text-sm">Completa la ficha para guardar el tour como borrador.</p>
      ) : (
        <p className="mt-3 text-sm">{tour?.name} · Borrador</p>
      )}

      {mode === 'edit' ? (
        <div className="mt-6 flex gap-6 border-b border-forest/10 text-sm">
          {(
            [
              ['ficha', 'Ficha'],
              ['fotos', 'Fotos'],
              ['publicacion', 'Publicación'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => openSection(value)}
              className={cn(
                'pb-3',
                section === value
                  ? 'text-forest underline decoration-gold underline-offset-8'
                  : 'text-charcoal',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      ) : null}

      {section === 'ficha' ? (
        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-5" noValidate>
          <label className="text-sm" htmlFor="tour-name">
            Nombre del tour
            <input
              id="tour-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Nombre visible en el catálogo"
              className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
            />
          </label>
          <label className="text-sm" htmlFor="tour-slug">
            Slug
            <input
              id="tour-slug"
              value={slug}
              readOnly
              placeholder="Se genera a partir del nombre"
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
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm" htmlFor="tour-summary">
            Descripción
            <textarea
              id="tour-summary"
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              placeholder="Describe la experiencia"
              rows={4}
              className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
            />
          </label>
          <label className="text-sm" htmlFor="tour-bring">
            Qué llevar
            <textarea
              id="tour-bring"
              value={bring}
              onChange={(event) => setBring(event.target.value)}
              placeholder="Equipo y ropa recomendados"
              rows={3}
              className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
            />
          </label>
          <label className="text-sm" htmlFor="price-mode">
            Modalidad de precio
            <select
              id="price-mode"
              value={priceMode}
              onChange={(event) => setPriceMode(event.target.value as 'single' | 'double')}
              className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
            >
              <option value="single">Simple: una tarifa</option>
              <option value="double">Doble: individual y doble</option>
            </select>
          </label>
          <label className="text-sm" htmlFor="single-price">
            {priceMode === 'double' ? 'Precio individual (USD)' : 'Precio (USD)'}
            <input
              id="single-price"
              inputMode="decimal"
              value={singlePrice}
              onChange={(event) => setSinglePrice(event.target.value)}
              className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
            />
          </label>
          {priceMode === 'double' ? (
            <label className="text-sm" htmlFor="double-price">
              Precio doble (USD)
              <input
                id="double-price"
                inputMode="decimal"
                value={doublePrice}
                onChange={(event) => setDoublePrice(event.target.value)}
                className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
              />
            </label>
          ) : null}
          <button type="submit" className="self-start bg-forest px-4 py-3 text-sm text-ivory">
            {mode === 'create' ? 'Guardar borrador' : 'Guardar cambios'}
          </button>
        </form>
      ) : null}

      {section === 'fotos' && tour ? (
        <form onSubmit={onSubmit} className="mt-6" noValidate>
          <MediaFrame
            photo={tour.photo}
            pendingLabel="Foto oficial pendiente"
            className="aspect-[16/6] min-h-40"
          />
          <button type="button" className="mt-4 bg-forest px-4 py-3 text-sm text-ivory">
            + Subir fotos
          </button>
          <label className="mt-5 block text-sm" htmlFor="cover-alt">
            Texto alternativo de portada
            <input
              id="cover-alt"
              value={altText}
              onChange={(event) => setAltText(event.target.value)}
              placeholder="Describe lo que se ve en la foto"
              className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
            />
          </label>
          <p className="mt-4 text-sm leading-relaxed">
            Puedes subir varias fotos a la vez y añadir más cuando quieras. Elige una como portada.
            Cada foto admite texto alternativo, cambio de orden y eliminación.
          </p>
          <h2 className="mt-6 text-xl">
            Galería · {(tour.photo ? 1 : 0) + (tour.gallery?.length ?? 0)} fotos de ejemplo
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {tour.photo ? (
              <li className="flex gap-4 border border-forest/10 p-3">
                <img src={tour.photo.src} alt="" className="h-16 w-20 object-cover" />
                <div className="text-sm">
                  <p>Portada</p>
                  <p className="text-charcoal/70">Editar texto alternativo</p>
                  <p className="mt-2">↑ ↓ · Eliminar</p>
                </div>
              </li>
            ) : (
              <li className="border border-forest/10 bg-[#e4eadb] p-4 text-sm text-forest">
                Foto oficial pendiente
              </li>
            )}
            {tour.gallery?.map((photo) => (
              <li key={photo.src} className="flex gap-4 border border-forest/10 p-3">
                <img src={photo.src} alt="" className="h-16 w-20 object-cover" />
                <div className="text-sm">
                  <p>Foto secundaria</p>
                  <p className="text-charcoal/70">Editar texto alternativo</p>
                  <p className="mt-2">↑ ↓ · Hacer portada · Eliminar</p>
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="mt-4 border border-forest/20 px-4 py-3 text-sm text-forest"
          >
            + Añadir más fotos
          </button>
          <button type="submit" className="mt-4 block bg-forest px-4 py-3 text-sm text-ivory">
            Guardar cambios
          </button>
        </form>
      ) : null}

      {section === 'publicacion' && tour ? (
        <form onSubmit={onSubmit} className="mt-6 max-w-xl" noValidate>
          <label className="block text-sm" htmlFor="publish-status">
            Estado
            <input
              id="publish-status"
              readOnly
              value="Borrador"
              className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
            />
          </label>
          <p className="mt-4 text-sm leading-relaxed">
            Revisa nombre, categoría, descripción y precio antes de publicar. Puedes añadir la
            portada y la galería después.
          </p>
          <p className="mt-4 text-sm">Ficha completa para publicar.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to={`${publicRoutes.tour(tour.slug)}`}
              className="border border-forest/20 px-4 py-3 text-sm text-forest no-underline"
            >
              Vista previa
            </Link>
            <button type="button" className="bg-forest px-4 py-3 text-sm text-ivory">
              Publicar tour
            </button>
          </div>
          <p className="mt-6 text-sm">
            Al despublicar, el tour vuelve a borrador y queda fuera del catálogo público.
          </p>
          <button type="submit" className="mt-4 bg-forest px-4 py-3 text-sm text-ivory">
            Guardar cambios
          </button>
        </form>
      ) : null}
    </div>
  )
}
