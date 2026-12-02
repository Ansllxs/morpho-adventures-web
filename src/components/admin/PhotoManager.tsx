import { useState } from 'react'
import { assertImageFile } from '@/features/admin/images'

export type EditablePhoto = {
  id: string
  previewUrl: string
  altEn: string
  altEs: string
  storagePath: string | null
  localSource: string | null
  objectPosition: string
  file: File | null
  progress: number | null
}

type PhotoManagerProps = {
  photos: EditablePhoto[]
  onChange: (photos: EditablePhoto[]) => void
}

function photoFromFile(file: File): EditablePhoto {
  return {
    id: crypto.randomUUID(),
    previewUrl: URL.createObjectURL(file),
    altEn: '',
    altEs: '',
    storagePath: null,
    localSource: null,
    objectPosition: 'center',
    file,
    progress: null,
  }
}

export function PhotoManager({ photos, onChange }: PhotoManagerProps) {
  const [notice, setNotice] = useState('')

  function addFiles(files: File[]) {
    const accepted: EditablePhoto[] = []
    const problems: string[] = []
    files.forEach((file) => {
      try {
        assertImageFile(file)
        accepted.push(photoFromFile(file))
      } catch (error) {
        problems.push(`${file.name}: ${error instanceof Error ? error.message : 'archivo no válido'}`)
      }
    })
    if (accepted.length > 0) onChange([...photos, ...accepted])
    setNotice(problems.join(' '))
  }

  function makeCover(id: string) {
    const index = photos.findIndex((photo) => photo.id === id)
    if (index <= 0) return
    const next = [...photos]
    const [item] = next.splice(index, 1)
    onChange([item, ...next])
  }

  return (
    <div>
      <label className="inline-flex cursor-pointer bg-forest px-4 py-3 text-sm text-ivory">
        Agregar fotografías
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          multiple
          className="sr-only"
          onChange={(event) => {
            addFiles([...(event.target.files ?? [])])
            event.target.value = ''
          }}
        />
      </label>
      {notice ? (
        <p className="mt-3 text-sm" role="alert">
          {notice}
        </p>
      ) : null}
      {photos.length === 0 ? <p className="mt-4 text-sm">Todavía no hay fotografías.</p> : null}
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {photos.map((photo, index) => (
          <li key={photo.id} className="border border-forest/10 p-3">
            {photo.previewUrl ? (
              <img src={photo.previewUrl} alt="" className="aspect-[4/3] w-full object-cover" />
            ) : (
              <div className="grid aspect-[4/3] place-items-center bg-[#e4eadb] text-sm text-forest">
                Sin vista previa
              </div>
            )}
            {photo.progress !== null ? (
              <div className="mt-2 h-1.5 bg-forest/10" aria-hidden="true">
                <div className="h-full bg-forest" style={{ width: `${Math.round(photo.progress * 100)}%` }} />
              </div>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-3 text-sm">
              {index === 0 ? (
                <span className="text-forest">Portada</span>
              ) : (
                <button type="button" className="text-forest" onClick={() => makeCover(photo.id)}>
                  Portada
                </button>
              )}
              <button
                type="button"
                className="text-forest"
                onClick={() => {
                  if (photo.previewUrl.startsWith('blob:')) URL.revokeObjectURL(photo.previewUrl)
                  onChange(photos.filter((item) => item.id !== photo.id))
                }}
              >
                Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
