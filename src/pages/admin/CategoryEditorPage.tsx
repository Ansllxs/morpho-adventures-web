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
  const [altText, setAltText] = useState('')
  useDocumentTitle(mode === 'create' ? 'Nueva categoría' : 'Editar categoría')
  const generatedSlug = useMemo(
    () => (mode === 'edit' && category ? category.slug : slugify(name)),
    [category, mode, name],
  )

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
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
      <label className="mt-8 block text-sm" htmlFor="category-name">
        Nombre público
        <input
          id="category-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nombre de la categoría"
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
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
      <label className="mt-5 block text-sm" htmlFor="category-alt">
        Texto alternativo
        <input
          id="category-alt"
          value={altText}
          onChange={(event) => setAltText(event.target.value)}
          placeholder="Describe la imagen de la categoría"
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      <button type="submit" className="mt-6 bg-forest px-4 py-3 text-sm text-ivory">
        Guardar categoría
      </button>
    </form>
  )
}
