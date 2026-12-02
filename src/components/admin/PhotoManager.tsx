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

function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const next = index + direction
  if (next < 0 || next >= items.length) return items
  const copy = [...items]
  const [item] = copy.splice(index, 1)
  copy.splice(next, 0, item)
  return copy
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
  const [dragOver, setDragOver] = useState(false)
  const [dragging, setDragging] = useState<string | null>(null)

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

  function update(id: string, patch: Partial<EditablePhoto>) {
    onChange(photos.map((photo) => (photo.id === id ? { ...photo, ...patch } : photo)))
  }

  return (
    <div>
      <p className="text-sm leading-relaxed">
        La primera foto es la portada. Puedes arrastrarla para cambiar el orden. Los archivos
        originales no se modifican: si una imagen es muy grande, se prepara una versión de hasta
        1920 px antes de subirla.
      </p>
      <div
        className={`mt-4 border border-dashed px-4 py-6 text-sm ${dragOver ? 'border-forest bg-forest/5' : 'border-forest/20'}`}
        onDragOver={(event) => {
          event.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragOver(false)
          addFiles([...(event.dataTransfer.files ?? [])])
        }}
      >
        Arrastra fotografías aquí o selecciónalas desde tu equipo.
        <label className="mt-4 inline-flex cursor-pointer bg-forest px-4 py-3 text-sm text-ivory">
          Añadir fotos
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
      </div>
      {notice ? <p className="mt-3 text-sm">{notice}</p> : null}
      <ul className="mt-4 flex flex-col gap-3">
        {photos.map((photo, index) => (
          <li
            key={photo.id}
            draggable
            onDragStart={() => setDragging(photo.id)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => {
              if (!dragging || dragging === photo.id) return
              const from = photos.findIndex((item) => item.id === dragging)
              const next = [...photos]
              const [item] = next.splice(from, 1)
              next.splice(index, 0, item)
              onChange(next)
              setDragging(null)
            }}
            className="flex gap-4 border border-forest/10 p-3"
          >
            {photo.previewUrl ? (
              <img src={photo.previewUrl} alt="" className="h-16 w-24 object-cover" />
            ) : (
              <div className="grid h-16 w-24 place-items-center bg-[#e4eadb] text-center text-xs text-forest">
                Sin vista previa
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm">{index === 0 ? 'Portada' : `Foto ${index + 1}`}</p>
              {photo.progress !== null ? (
                <div className="mt-2 h-1.5 bg-forest/10" aria-hidden="true">
                  <div className="h-full bg-forest" style={{ width: `${Math.round(photo.progress * 100)}%` }} />
                </div>
              ) : null}
              <label className="mt-2 block text-sm">
                Texto alternativo (ES)
                <input
                  value={photo.altEs}
                  onChange={(event) => update(photo.id, { altEs: event.target.value })}
                  className="mt-1 w-full border border-forest/15 bg-ivory px-3 py-2"
                />
              </label>
              <label className="mt-2 block text-sm">
                Texto alternativo (EN)
                <input
                  value={photo.altEn}
                  onChange={(event) => update(photo.id, { altEn: event.target.value })}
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
                {index > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const next = [...photos]
                      const [item] = next.splice(index, 1)
                      onChange([item, ...next])
                    }}
                  >
                    Usar como portada
                  </button>
                ) : null}
                <label className="cursor-pointer text-forest">
                  Reemplazar
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      event.target.value = ''
                      if (!file) return
                      try {
                        assertImageFile(file)
                        if (photo.previewUrl.startsWith('blob:')) URL.revokeObjectURL(photo.previewUrl)
                        update(photo.id, { file, previewUrl: URL.createObjectURL(file), progress: null })
                        setNotice('')
                      } catch (error) {
                        setNotice(error instanceof Error ? error.message : 'No se pudo usar ese archivo.')
                      }
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    if (photo.previewUrl.startsWith('blob:')) URL.revokeObjectURL(photo.previewUrl)
                    onChange(photos.filter((item) => item.id !== photo.id))
                  }}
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
