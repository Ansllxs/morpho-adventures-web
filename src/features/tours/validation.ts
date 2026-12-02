import { isSlug } from '@/features/admin/slug'
import type { AdminCopy, AdminPrice, AdminPhoto } from '@/features/admin/tours'

export type TourFormInput = {
  slug: string
  categoryId: string
  status: 'draft' | 'published'
  english: AdminCopy
  spanish: AdminCopy
  prices: AdminPrice[]
  photos: Array<Pick<AdminPhoto, 'storagePath'> & { file?: File | null }>
}

function money(value: string) {
  return /^(?:[1-9]\d*|0)(?:\.\d{1,2})?$/.test(value.trim()) && Number(value) > 0
}

function listErrors(copy: AdminCopy, language: 'Español' | 'Inglés', errors: string[]) {
  copy.itinerary.forEach((entry, index) => {
    if (!entry.title.trim() && entry.detail.trim()) {
      errors.push(`La parada ${index + 1} del itinerario en ${language.toLowerCase()} necesita un título.`)
    }
  })
  copy.faqs.forEach((entry, index) => {
    const question = entry.question.trim()
    const answer = entry.answer.trim()
    if ((question && !answer) || (!question && answer)) {
      errors.push(`La pregunta ${index + 1} en ${language.toLowerCase()} necesita pregunta y respuesta.`)
    }
  })
}

export function activePrices(prices: AdminPrice[]) {
  return prices.filter(
    (price) => price.amount.trim() || price.labelEn.trim() || price.labelEs.trim(),
  )
}

export function validateTourForm(input: TourFormInput) {
  const errors: string[] = []
  if (!input.spanish.name.trim()) errors.push('Escribe el nombre en español.')
  if (!input.english.name.trim()) errors.push('Escribe el nombre en inglés.')
  if (!input.categoryId) errors.push('Selecciona una categoría.')
  if (input.slug && !isSlug(input.slug)) {
    errors.push('No se pudo preparar la dirección del tour. Revisa el nombre.')
  }
  listErrors(input.spanish, 'Español', errors)
  listErrors(input.english, 'Inglés', errors)

  const prices = activePrices(input.prices)
  const codes = new Set<string>()
  prices.forEach((price, index) => {
    if (!money(price.amount)) {
      errors.push(`El precio ${index + 1} debe ser un número mayor que cero, con hasta dos decimales.`)
    }
    if (codes.has(price.code)) errors.push('Hay precios repetidos en el tour.')
    codes.add(price.code)
  })

  return [...new Set(errors)]
}
