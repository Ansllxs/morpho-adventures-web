import { useMemo, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { adminRoutes } from '@/constants/routes'
import { categories } from '@/features/tours/catalog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

type CategoryEditorPageProps = {
  mode: 'create' | 'edit'
}

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function CategoryEditorPage({ mode }: CategoryEditorPageProps) {
  const { slug } = useParams()
  const category = mode === 'edit' ? categories.find((item) => item.slug === slug) : undefined
  const [name, setName] = useState(category?.name ?? '')
  const [nameEs, setNameEs] = useState(category?.translations?.es?.name ?? '')
  const [altText, setAltText] = useState(category?.photo?.alt ?? '')
  const [altTextEs, setAltTextEs] = useState('')
  const [notice, setNotice] = useState('')
  useDocumentTitle(mode === 'create' ? 'Nueva categoría' : 'Editar categoría')
  const generatedSlug = useMemo(
    () => (mode === 'edit' && category ? category.slug : slugify(name)),
    [category, mode, name],
  )

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(
      'Estos cambios se quedan en esta pantalla. Guardar la categoría requiere conectar Supabase. No se ha guardado nada.',
    )
  }

  if (mode === 'edit' && !category) {
    return (
      <div>
        <h1 className="text-5xl">Categoría no encontrada</h1>
        <Link to={adminRoutes.categories} className="mt-6 inline-flex text-forest">
          Volver a categorías
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl" noValidate>
      <h1 className="text-5xl md:text-6xl">
        {mode === 'create' ? 'Nueva categoría' : 'Editar categoría'}
      </h1>
      <p className="mt-3 text-sm leading-relaxed">
        El slug y la fotografía se comparten. El nombre público se edita en español y en inglés.
      </p>
      {notice ? <p className="mt-4 border border-gold/50 px-4 py-3 text-sm">{notice}</p> : null}
      <h2 className="mt-8 text-2xl text-forest">Español (ES)</h2>
      <label className="mt-4 block text-sm" htmlFor="category-name-es">
        Nombre público
        <input
          id="category-name-es"
          value={nameEs}
          onChange={(event) => setNameEs(event.target.value)}
          placeholder="Nombre en español"
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      <h2 className="mt-8 text-2xl text-forest">Inglés (EN)</h2>
      <label className="mt-4 block text-sm" htmlFor="category-name">
        Nombre público
        <input
          id="category-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Category name"
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      <h2 className="mt-8 text-2xl text-forest">Datos compartidos</h2>
      <label className="mt-5 block text-sm" htmlFor="category-slug">
        Slug
        <input
          id="category-slug"
          readOnly
          value={generatedSlug}
          placeholder="Se genera a partir del nombre"
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      <div className="mt-5 flex min-h-40 items-center bg-[#e4eadb] px-6 text-sm text-forest">
        Foto de categoría pendiente
      </div>
      <button type="button" className="mt-4 border border-forest/20 px-4 py-3 text-sm text-forest">
        Subir foto
      </button>
      <label className="mt-5 block text-sm" htmlFor="category-alt-es">
        Texto alternativo (ES)
        <input
          id="category-alt-es"
          value={altTextEs}
          onChange={(event) => setAltTextEs(event.target.value)}
          placeholder="Describe la imagen en español"
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      <label className="mt-5 block text-sm" htmlFor="category-alt">
        Texto alternativo (EN)
        <input
          id="category-alt"
          value={altText}
          onChange={(event) => setAltText(event.target.value)}
          placeholder="Describe the category image"
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      <button type="submit" className="mt-6 bg-forest px-4 py-3 text-sm text-ivory">
        Guardar categoría
      </button>
    </form>
  )
}
