import { execFileSync } from 'node:child_process'
import { createClient } from '@supabase/supabase-js'
import { existsSync, mkdtempSync, readFileSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join, resolve } from 'node:path'

const sizeLimit = 10 * 1024 * 1024
const mimeByExtension = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
}

function loadEnvFile(filename) {
  const path = resolve(filename)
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

loadEnvFile('.env.local')
loadEnvFile('.env')

const url = readEnv('SUPABASE_URL') || readEnv('VITE_SUPABASE_URL')
const serviceKey = readEnv('SUPABASE_SERVICE_ROLE_KEY')

if (!url) {
  console.error('Agrega la URL del proyecto en .env.local.')
  process.exit(1)
}

const supabase = serviceKey
  ? createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
  : null
const tempDir = mkdtempSync(join(tmpdir(), 'morpho-photos-'))

function query(sql, write = false) {
  if (supabase && !write) return null
  const args = ['supabase', 'db', 'query', '--remote', '--output-format', 'json']
  if (write) args.push('--yes')
  else args.push('--read-only')
  args.push(sql)
  const output = execFileSync('npx', args, { encoding: 'utf8' })
  const parsed = JSON.parse(output.slice(output.indexOf('{')))
  return parsed.rows ?? []
}

function quote(value) {
  return `'${String(value).replaceAll("'", "''")}'`
}

function prepare(source, id) {
  const extension = extname(source).toLowerCase()
  const contentType = mimeByExtension[extension]
  if (!contentType) return null
  if (statSync(source).size <= sizeLimit) return { file: source, contentType, extension }
  const file = join(tempDir, `${id}.jpg`)
  execFileSync('sips', [
    '-s', 'format', 'jpeg',
    '-s', 'formatOptions', '60',
    '--resampleWidth', '2400',
    source,
    '--out', file,
  ])
  if (statSync(file).size > sizeLimit) {
    execFileSync('sips', [
      '-s', 'format', 'jpeg',
      '-s', 'formatOptions', '40',
      '--resampleWidth', '1800',
      file,
      '--out', file,
    ])
  }
  return { file, contentType: 'image/jpeg', extension: '.jpg' }
}

async function uploadFile(storagePath, file, contentType) {
  if (supabase) {
    const upload = await supabase.storage.from('tour-images').upload(storagePath, readFileSync(file), {
      contentType,
      upsert: false,
    })
    if (upload.error) throw new Error(upload.error.message)
    return
  }
  execFileSync(
    'npx',
    ['supabase', '--experimental', '--yes', 'storage', 'cp', '--remote', '--content-type', contentType, file, `ss:///tour-images/${storagePath}`],
    { stdio: 'inherit' },
  )
}

async function saveTourPath(id, storagePath) {
  if (supabase) {
    const update = await supabase.from('tour_images').update({ storage_path: storagePath }).eq('id', id).is('storage_path', null)
    if (update.error) throw new Error(update.error.message)
    return
  }
  query(
    `update public.tour_images set storage_path = ${quote(storagePath)} where id = ${quote(id)}::uuid and storage_path is null`,
    true,
  )
}

async function saveCategoryPath(id, storagePath) {
  if (supabase) {
    const update = await supabase.from('categories').update({ image_storage_path: storagePath }).eq('id', id).is('image_storage_path', null)
    if (update.error) throw new Error(update.error.message)
    return
  }
  query(
    `update public.categories set image_storage_path = ${quote(storagePath)} where id = ${quote(id)} and image_storage_path is null`,
    true,
  )
}

let images
let categories
if (supabase) {
  const imageResult = await supabase
    .from('tour_images')
    .select('id, tour_id, local_source, storage_path')
    .is('storage_path', null)
    .not('local_source', 'is', null)
  if (imageResult.error) {
    console.error(imageResult.error.message)
    process.exit(1)
  }
  images = imageResult.data ?? []
  const categoryResult = await supabase
    .from('categories')
    .select('id, image_local_source, image_storage_path')
    .is('image_storage_path', null)
    .not('image_local_source', 'is', null)
  if (categoryResult.error) {
    console.error(categoryResult.error.message)
    process.exit(1)
  }
  categories = categoryResult.data ?? []
} else {
  console.log('No hay service role key. Se usa la sesión autenticada de Supabase CLI.')
  images = query(
    "select id, tour_id, local_source from public.tour_images where storage_path is null and local_source is not null order by sort_order",
  )
  categories = query(
    "select id, image_local_source from public.categories where image_storage_path is null and image_local_source is not null order by sort_order",
  )
}

let uploaded = 0
let failed = 0

for (const image of images) {
  const source = resolve(image.local_source)
  if (!existsSync(source)) {
    failed += 1
    console.error(`No existe el archivo local: ${image.local_source}`)
    continue
  }
  const prepared = prepare(source, image.id)
  if (!prepared || statSync(prepared.file).size > sizeLimit) {
    failed += 1
    console.error(`No se pudo preparar dentro del límite de 10 MB: ${image.local_source}`)
    continue
  }
  const storagePath = `tours/${image.tour_id}/${image.id}${prepared.extension}`
  try {
    await uploadFile(storagePath, prepared.file, prepared.contentType)
    await saveTourPath(image.id, storagePath)
    uploaded += 1
    console.log(`Subida: ${image.local_source} -> ${storagePath}`)
  } catch (error) {
    failed += 1
    console.error(`${image.local_source}: ${error instanceof Error ? error.message : 'falló la subida'}`)
  }
}

for (const category of categories) {
  const source = resolve(category.image_local_source)
  if (!existsSync(source)) {
    failed += 1
    console.error(`No existe el archivo local: ${category.image_local_source}`)
    continue
  }
  const prepared = prepare(source, category.id)
  if (!prepared || statSync(prepared.file).size > sizeLimit) {
    failed += 1
    console.error(`No se pudo preparar dentro del límite de 10 MB: ${category.image_local_source}`)
    continue
  }
  const storagePath = `categories/${category.id}${prepared.extension}`
  try {
    await uploadFile(storagePath, prepared.file, prepared.contentType)
    await saveCategoryPath(category.id, storagePath)
    uploaded += 1
    console.log(`Subida: ${category.image_local_source} -> ${storagePath}`)
  } catch (error) {
    failed += 1
    console.error(`${category.image_local_source}: ${error instanceof Error ? error.message : 'falló la subida'}`)
  }
}

console.log(`Fotografías subidas: ${uploaded}. Fallos: ${failed}. Los archivos originales no se modificaron.`)
if (failed > 0) process.exit(1)
