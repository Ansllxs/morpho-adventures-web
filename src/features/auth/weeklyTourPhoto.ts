import { supabase } from '@/lib/supabase'

const timeZone = 'America/Costa_Rica'
const signedUrlSeconds = 60 * 60
const refreshAfterMs = 50 * 60 * 1000

export type WeeklyTourPhoto = {
  path: string
  url: string
  position: string
  refreshAfterMs: number
}

type CostaRicaDate = {
  year: number
  month: number
  day: number
}

function costaRicaDate(date: Date): CostaRicaDate {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value)
  return { year: value('year'), month: value('month'), day: value('day') }
}

/** Weeks since Monday 5 January 1970, using the Costa Rica calendar. */
export function costaRicaWeekIndex(date = new Date()) {
  const { year, month, day } = costaRicaDate(date)
  const days = Math.floor((Date.UTC(year, month - 1, day) - Date.UTC(1970, 0, 5)) / 86_400_000)
  return Math.floor(days / 7)
}

export function weeklyPhotoIndex(weekIndex: number, count: number) {
  if (count <= 0) return 0
  return ((weekIndex % count) + count) % count
}

/** Milliseconds until the next Monday at 00:00 in Costa Rica. */
export function msUntilNextCostaRicaMonday(now = new Date()) {
  const { year, month, day } = costaRicaDate(now)
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay()
  const daysAhead = (7 - ((weekday - 1 + 7) % 7)) % 7 || 7
  const nextMonday = Date.UTC(year, month - 1, day + daysAhead, 6, 0, 0)
  return Math.max(1_000, nextMonday - now.getTime())
}

async function publishedTourIds() {
  if (!supabase) return []
  const { data, error } = await supabase.from('tours').select('id').eq('status', 'published')
  if (error || !data) return []
  return data.map((tour) => tour.id)
}

async function signPath(path: string): Promise<WeeklyTourPhoto | null> {
  if (!supabase) return null
  const { data, error } = await supabase.storage.from('tour-images').createSignedUrl(path, signedUrlSeconds)
  if (error || !data?.signedUrl) return null
  return { path, url: data.signedUrl, position: 'center', refreshAfterMs }
}

export async function signWeeklyTourPhoto(path: string) {
  return signPath(path)
}

/**
 * Picks one Storage photograph from published tours.
 * The choice depends only on the Costa Rica week and the current eligible set.
 */
export async function selectWeeklyTourPhoto(now = new Date()): Promise<WeeklyTourPhoto | null> {
  if (!supabase) return null
  const tourIds = await publishedTourIds()
  if (tourIds.length === 0) return null

  const eligible = supabase
    .from('tour_images')
    .select('id', { count: 'exact', head: true })
    .in('tour_id', tourIds)
    .not('storage_path', 'is', null)
  const { count, error } = await eligible
  if (error || !count) return null

  const index = weeklyPhotoIndex(costaRicaWeekIndex(now), count)
  const { data, error: rowError } = await supabase
    .from('tour_images')
    .select('storage_path, object_position')
    .in('tour_id', tourIds)
    .not('storage_path', 'is', null)
    .order('id', { ascending: true })
    .range(index, index)
    .maybeSingle()
  if (rowError || !data?.storage_path) return null

  const signed = await signPath(data.storage_path)
  if (!signed) return null
  return { ...signed, position: data.object_position?.trim() || 'center' }
}
