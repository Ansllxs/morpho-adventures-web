import { createClient } from '@supabase/supabase-js'
import { existsSync, readFileSync } from 'node:fs'
import { extname, resolve } from 'node:path'

const mimeByExtension = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
}

function loadEnvFile() {
  const path = resolve('.env')
  if (!existsSync(path)) return
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const separator = trimmed.indexOf('=')
    if (separator === -1) continue
    const key = trimmed.slice(0, separator).trim()
    const value = trimmed.slice(separator + 1).trim().replace(/^['"]|['"]$/g, '')
    if (!process.env[key]) process.env[key] = value
  }
}

function readEnv(name) {
  return process.env[name]?.trim() ?? ''
}

loadEnvFile()

const url = readEnv('SUPABASE_URL') || readEnv('VITE_SUPABASE_URL')
const serviceKey = readEnv('SUPABASE_SERVICE_ROLE_KEY')

if (!url || !serviceKey) {
  console.error('Agrega la URL del proyecto y SUPABASE_SERVICE_ROLE_KEY en .env. No uses el prefijo VITE_ para la service role key.')
  process.exit(1)
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const { data: images, error } = await supabase
  .from('tour_images')
  .select('id, tour_id, local_source, storage_path')
  .is('storage_path', null)
  .not('local_source', 'is', null)

if (error) {
  console.error(error.message)
  process.exit(1)
}

let uploaded = 0
let failed = 0

for (const image of images ?? []) {
  const source = resolve(image.local_source)
  if (!existsSync(source)) {
    failed += 1
    console.error(`No existe el archivo local: ${image.local_source}`)
    continue
  }

  const extension = extname(source).toLowerCase()
  const contentType = mimeByExtension[extension]
  if (!contentType) {
    failed += 1
    console.error(`Tipo no permitido: ${image.local_source}`)
    continue
  }

  const storagePath = `tours/${image.tour_id}/${image.id}${extension}`
  const body = readFileSync(source)
  const upload = await supabase.storage.from('tour-images').upload(storagePath, body, {
    contentType,
    upsert: true,
  })

  if (upload.error) {
    failed += 1
    console.error(`${image.local_source}: ${upload.error.message}`)
    continue
  }

  const update = await supabase
    .from('tour_images')
    .update({ storage_path: storagePath })
    .eq('id', image.id)

  if (update.error) {
    failed += 1
    console.error(`${image.local_source}: ${update.error.message}`)
    continue
  }

  uploaded += 1
  console.log(`Subida: ${image.local_source} -> ${storagePath}`)
}

const categories = await supabase
  .from('categories')
  .select('id, image_local_source, image_storage_path')
  .is('image_storage_path', null)
  .not('image_local_source', 'is', null)

if (categories.error) {
  console.error(categories.error.message)
  process.exit(1)
}

for (const category of categories.data ?? []) {
  const source = resolve(category.image_local_source)
  if (!existsSync(source)) {
    failed += 1
    console.error(`No existe el archivo local: ${category.image_local_source}`)
    continue
  }

  const extension = extname(source).toLowerCase()
  const contentType = mimeByExtension[extension]
  if (!contentType) {
    failed += 1
    console.error(`Tipo no permitido: ${category.image_local_source}`)
    continue
  }

  const storagePath = `categories/${category.id}${extension}`
  const upload = await supabase.storage.from('tour-images').upload(storagePath, readFileSync(source), {
    contentType,
    upsert: true,
  })

  if (upload.error) {
    failed += 1
    console.error(`${category.image_local_source}: ${upload.error.message}`)
    continue
  }

  const update = await supabase
    .from('categories')
    .update({ image_storage_path: storagePath })
    .eq('id', category.id)

  if (update.error) {
    failed += 1
    console.error(`${category.image_local_source}: ${update.error.message}`)
    continue
  }

  uploaded += 1
  console.log(`Subida: ${category.image_local_source} -> ${storagePath}`)
}

console.log(`Fotografías subidas: ${uploaded}. Fallos: ${failed}.`)
if (failed > 0) process.exit(1)
