import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { adminRoutes } from '@/constants/routes'
import { usePublicCatalog } from '@/features/catalog/usePublicCatalog'
import { loadAdminCategories, saveAdminCategory, type CategorySaveInput } from '@/features/admin/categories'
import { adminErrorText } from '@/features/admin/errors'
import { prepareImage, removeUnreferencedFiles, storagePath, uploadImage } from '@/features/admin/images'
import { isSlug, slugify } from '@/features/admin/slug'
import { useUnsavedChanges } from '@/features/admin/useUnsavedChanges'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

type CategoryEditorPageProps = {
  mode: 'create' | 'edit'
}

const blank: CategorySaveInput = {
  id: null,
  slug: '',
  sortOrder: null,
  name: '',
  nameEs: '',
  description: '',
  descriptionEs: '',
  altEn: '',
  altEs: '',
  imagePath: null,
  imagePosition: 'center',
}

export function CategoryEditorPage({ mode }: CategoryEditorPageProps) {
  const { slug } = useParams()
  return <CategoryForm key={`${mode}:${slug ?? 'new'}`} mode={mode} routeSlug={slug} />
}

function readNotice(state: unknown) {
  if (!state || typeof state !== 'object' || !('notice' in state)) return ''
  return typeof state.notice === 'string' ? state.notice : ''
}

function CategoryForm({ mode, routeSlug }: { mode: 'create' | 'edit'; routeSlug?: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { reload } = usePublicCatalog()
  const [form, setForm] = useState<CategorySaveInput>(blank)
  const [previewUrl, setPreviewUrl] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [slugLocked, setSlugLocked] = useState(mode === 'edit')
  const [baseline, setBaseline] = useState('')
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading')
  const [errors, setErrors] = useState<string[]>([])
  const [notice, setNotice] = useState(() => readNotice(location.state))
  const [saving, setSaving] = useState(false)
  useDocumentTitle(mode === 'create' ? 'Nueva categoría' : 'Editar categoría')

  useEffect(() => {
    let active = true
    if (mode === 'create') {
      Promise.resolve().then(() => {
        if (!active) return
        setBaseline(JSON.stringify({ ...blank, file: null }))
        setStatus('ready')
      })
      return () => {
        active = false
      }
    }
    loadAdminCategories()
      .then((categories) => {
        if (!active) return
        const category = categories.find((item) => item.slug === routeSlug)
        if (!category) {
          setStatus('missing')
          return
        }
        const initial: CategorySaveInput = {
          id: category.id,
          slug: category.slug,
          sortOrder: category.sortOrder,
          name: category.name,
          nameEs: category.nameEs,
          description: category.description,
          descriptionEs: category.descriptionEs,
          altEn: category.altEn,
          altEs: category.altEs,
          imagePath: category.imagePath,
          imagePosition: category.imagePosition,
        }
        setForm(initial)
        setPreviewUrl(category.previewUrl)
        setBaseline(JSON.stringify({ ...initial, file: null }))
        setStatus('ready')
      })
      .catch(() => {
        if (active) setStatus('error')
      })
    return () => {
      active = false
    }
  }, [mode, routeSlug])

  const snapshot = JSON.stringify({ ...form, file: file ? `${file.name}:${file.size}` : null })
  useUnsavedChanges(status === 'ready' && !saving && snapshot !== baseline)

  function patch(partial: Partial<CategorySaveInput>) {
    setForm((current) => ({ ...current, ...partial }))
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const nextSlug = slugify(form.slug || form.name || form.nameEs)
    const nextErrors: string[] = []
    if (!isSlug(nextSlug)) nextErrors.push('El slug solo puede usar letras minúsculas, números y guiones.')
    if (!form.name.trim() && !form.nameEs.trim()) nextErrors.push('Escribe el nombre en español o en inglés.')
    setErrors(nextErrors)
    setNotice('')
    if (nextErrors.length > 0) return

    setSaving(true)
    let uploaded = ''
    try {
      let imagePath = form.imagePath
      if (file) {
        setProgress(0)
        const prepared = await prepareImage(file)
        uploaded = storagePath(`categories/${form.id ?? nextSlug}`, prepared.extension)
        await uploadImage(uploaded, prepared, setProgress)
        imagePath = uploaded
      }
      const saved = await saveAdminCategory({ ...form, slug: nextSlug, imagePath })
      const next = { ...form, id: form.id ?? saved.id, slug: nextSlug, imagePath }
      setForm(next)
      setFile(null)
      setBaseline(JSON.stringify({ ...next, file: null }))
      reload({ silent: true })
      const savedNotice = saved.storageWarning
        ? `La categoría se guardó. ${saved.storageWarning}`
        : 'La categoría se guardó.'
      setNotice(savedNotice)
      if (mode === 'create' || nextSlug !== routeSlug) {
        navigate(adminRoutes.categoryEdit(nextSlug), { replace: true, state: { notice: savedNotice } })
      }
    } catch (error) {
      if (uploaded) await removeUnreferencedFiles([uploaded]).catch(() => undefined)
      setErrors(adminErrorText(error))
      setNotice('')
    } finally {
      setSaving(false)
      setProgress(null)
    }
  }

  if (status === 'loading') return <p className="text-sm">Cargando la categoría…</p>
  if (status === 'error') return <p className="text-sm">No se pudo cargar la categoría. Revisa la conexión e inténtalo de nuevo.</p>
  if (status === 'missing') {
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
      <h1 className="text-5xl md:text-6xl">{mode === 'create' ? 'Nueva categoría' : 'Editar categoría'}</h1>
      <p className="mt-3 text-sm leading-relaxed">
        El slug y la fotografía se comparten. El nombre y la descripción se editan en español y en inglés.
      </p>
      {errors.length > 0 ? (
        <ul className="mt-4 border border-forest/15 px-4 py-3 text-sm" role="alert">
          {errors.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      {notice ? <p className="mt-4 border border-gold/50 px-4 py-3 text-sm">{notice}</p> : null}
      <h2 className="mt-8 text-2xl text-forest">Español (ES)</h2>
      <label className="mt-4 block text-sm" htmlFor="category-name-es">
        Nombre público
        <input
          id="category-name-es"
          value={form.nameEs}
          onChange={(event) => {
            const nameEs = event.target.value
            patch({
              nameEs,
              slug: slugLocked || form.name.trim() ? form.slug : slugify(nameEs),
            })
          }}
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      <label className="mt-4 block text-sm" htmlFor="category-description-es">
        Descripción
        <textarea
          id="category-description-es"
          value={form.descriptionEs}
          rows={4}
          onChange={(event) => patch({ descriptionEs: event.target.value })}
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      <h2 className="mt-8 text-2xl text-forest">Inglés (EN)</h2>
      <label className="mt-4 block text-sm" htmlFor="category-name">
        Nombre público
        <input
          id="category-name"
          value={form.name}
          onChange={(event) => {
            const name = event.target.value
            patch({ name, slug: slugLocked ? form.slug : slugify(name) || slugify(form.nameEs) })
          }}
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      <label className="mt-4 block text-sm" htmlFor="category-description">
        Descripción
        <textarea
          id="category-description"
          value={form.description}
          rows={4}
          onChange={(event) => patch({ description: event.target.value })}
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      <h2 className="mt-8 text-2xl text-forest">Datos compartidos</h2>
      <label className="mt-5 block text-sm" htmlFor="category-slug">
        Slug
        <input
          id="category-slug"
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
      <div
        className="mt-5 flex min-h-40 items-center justify-center bg-[#e4eadb] px-6 text-sm text-forest"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          const next = event.dataTransfer.files?.[0]
          if (!next) return
          if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl)
          setFile(next)
          setPreviewUrl(URL.createObjectURL(next))
        }}
      >
        {previewUrl ? (
          <img src={previewUrl} alt="" className="max-h-56 w-full object-cover" />
        ) : (
          'Arrastra una foto o selecciónala desde tu equipo.'
        )}
      </div>
      {progress !== null ? (
        <div className="mt-3 h-1.5 bg-forest/10" aria-hidden="true">
          <div className="h-full bg-forest" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      ) : null}
      <div className="mt-4 flex gap-3">
        <label className="inline-flex cursor-pointer border border-forest/20 px-4 py-3 text-sm text-forest">
          Subir foto
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            className="sr-only"
            onChange={(event) => {
              const next = event.target.files?.[0]
              event.target.value = ''
              if (!next) return
              if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl)
              setFile(next)
              setPreviewUrl(URL.createObjectURL(next))
            }}
          />
        </label>
        {previewUrl || form.imagePath ? (
          <button
            type="button"
            className="border border-forest/20 px-4 py-3 text-sm text-forest"
            onClick={() => {
              if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl)
              setFile(null)
              setPreviewUrl('')
              patch({ imagePath: null })
            }}
          >
            Quitar foto
          </button>
        ) : null}
      </div>
      <label className="mt-5 block text-sm" htmlFor="category-alt-es">
        Texto alternativo (ES)
        <input
          id="category-alt-es"
          value={form.altEs}
          onChange={(event) => patch({ altEs: event.target.value })}
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      <label className="mt-5 block text-sm" htmlFor="category-alt">
        Texto alternativo (EN)
        <input
          id="category-alt"
          value={form.altEn}
          onChange={(event) => patch({ altEn: event.target.value })}
          className="mt-2 w-full border border-forest/15 bg-ivory px-3 py-3"
        />
      </label>
      <button type="submit" disabled={saving} className="mt-6 bg-forest px-4 py-3 text-sm text-ivory disabled:opacity-60">
        {saving ? 'Guardando…' : 'Guardar categoría'}
      </button>
    </form>
  )
}
