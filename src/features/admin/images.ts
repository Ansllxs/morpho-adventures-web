import { supabase } from '@/lib/supabase'

const bucket = 'tour-images'
const maxEdge = 1920
const maxUploadBytes = 10 * 1024 * 1024
const maxSourceBytes = 40 * 1024 * 1024

const accepted = new Set(['image/jpeg', 'image/png', 'image/webp'])

export type PreparedImage = {
  blob: Blob
  contentType: 'image/webp' | 'image/jpeg'
  extension: 'webp' | 'jpg'
}

function fileType(file: File) {
  if (accepted.has(file.type)) return file.type
  const name = file.name.toLowerCase()
  if (name.endsWith('.jpg') || name.endsWith('.jpeg')) return 'image/jpeg'
  if (name.endsWith('.png')) return 'image/png'
  if (name.endsWith('.webp')) return 'image/webp'
  return ''
}

export function assertImageFile(file: File) {
  if (!fileType(file)) {
    throw new Error('Solo se aceptan fotografías JPEG, PNG o WebP.')
  }
  if (file.size > maxSourceBytes) {
    throw new Error('La fotografía es demasiado pesada para prepararla. Usa un archivo de menos de 40 MB.')
  }
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality)
  })
}

export async function prepareImage(file: File): Promise<PreparedImage> {
  assertImageFile(file)
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('No se pudo leer la fotografía. Prueba con otro archivo JPEG, PNG o WebP.')
  }

  const longest = Math.max(bitmap.width, bitmap.height)
  const scale = longest > maxEdge ? maxEdge / longest : 1
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) {
    bitmap.close()
    throw new Error('No se pudo preparar la fotografía en este navegador.')
  }
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const webp = await canvasBlob(canvas, 'image/webp', 0.82)
  let blob = webp
  let contentType: PreparedImage['contentType'] = 'image/webp'
  let extension: PreparedImage['extension'] = 'webp'
  if (!blob) {
    blob = await canvasBlob(canvas, 'image/jpeg', 0.86)
    contentType = 'image/jpeg'
    extension = 'jpg'
  }
  if (!blob) throw new Error('No se pudo comprimir la fotografía.')
  if (blob.size > maxUploadBytes) {
    const smaller = await canvasBlob(canvas, contentType, 0.6)
    if (smaller) blob = smaller
  }
  if (blob.size > maxUploadBytes) {
    throw new Error('La fotografía sigue siendo demasiado pesada después de optimizarla.')
  }
  return { blob, contentType, extension }
}

export function storagePath(folder: string, extension: PreparedImage['extension']) {
  const safeFolder = folder
    .split('/')
    .map((part) => part.replace(/[^a-zA-Z0-9_-]/g, ''))
    .filter(Boolean)
    .join('/')
  return `${safeFolder}/${crypto.randomUUID()}.${extension}`
}

export async function uploadImage(
  path: string,
  image: PreparedImage,
  onProgress: (ratio: number) => void,
) {
  if (!supabase) throw new Error('Supabase no está configurado.')
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY
  const base = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
  if (!token || !key || !base) throw new Error('La sesión expiró. Vuelve a ingresar.')

  const encoded = path.split('/').map(encodeURIComponent).join('/')
  await new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', `${base}/storage/v1/object/${bucket}/${encoded}`)
    request.setRequestHeader('authorization', `Bearer ${token}`)
    request.setRequestHeader('apikey', key)
    request.setRequestHeader('content-type', image.contentType)
    request.setRequestHeader('cache-control', '3600')
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total)
    }
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) resolve()
      else reject(new Error('No se pudo subir la fotografía.'))
    }
    request.onerror = () => reject(new Error('No se pudo subir la fotografía.'))
    request.send(image.blob)
  })
}

export async function removeUnreferencedFiles(paths: string[]) {
  if (!supabase) throw new Error('Supabase no está configurado.')
  const unique = [...new Set(paths.map((path) => path.trim()).filter(Boolean))]
  if (unique.length === 0) return
  const [tourImages, categories] = await Promise.all([
    supabase.from('tour_images').select('storage_path').in('storage_path', unique),
    supabase.from('categories').select('image_storage_path').in('image_storage_path', unique),
  ])
  if (tourImages.error || categories.error) {
    throw new Error('El cambio se guardó, pero no se pudieron comprobar las fotografías que había que borrar.')
  }
  const used = new Set<string>([
    ...(tourImages.data ?? []).flatMap((row) => (row.storage_path ? [row.storage_path] : [])),
    ...(categories.data ?? []).flatMap((row) => (row.image_storage_path ? [row.image_storage_path] : [])),
  ])
  const removable = unique.filter((path) => !used.has(path))
  if (removable.length === 0) return
  const { error } = await supabase.storage.from(bucket).remove(removable)
  if (error) {
    throw new Error('El cambio se guardó, pero no se pudieron borrar algunas fotografías del almacenamiento.')
  }
}
