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
  if (!isSlug(input.slug)) {
    errors.push('El slug solo puede usar letras minúsculas, números y guiones.')
  }
  listErrors(input.spanish, 'Español', errors)
  listErrors(input.english, 'Inglés', errors)

  const prices = activePrices(input.prices)
  const codes = new Set<string>()
  prices.forEach((price, index) => {
    if (!money(price.amount)) {
      errors.push(`El precio ${index + 1} debe ser un número mayor que cero, con hasta dos decimales.`)
    }
    if (!price.labelEs.trim() || !price.labelEn.trim()) {
      errors.push(`El precio ${index + 1} necesita una etiqueta en español y otra en inglés.`)
    }
    if (codes.has(price.code)) errors.push('Hay precios repetidos en el tour.')
    codes.add(price.code)
  })

  if (input.status === 'published') {
    if (!input.spanish.name.trim()) errors.push('El nombre en español es obligatorio para publicar.')
    if (!input.english.name.trim()) errors.push('El nombre en inglés es obligatorio para publicar.')
    if (!input.spanish.summary.trim()) errors.push('La descripción corta en español es obligatoria para publicar.')
    if (!input.english.summary.trim()) errors.push('La descripción corta en inglés es obligatoria para publicar.')
    if (!input.spanish.description.trim()) errors.push('La descripción completa en español es obligatoria para publicar.')
    if (!input.english.description.trim()) errors.push('La descripción completa en inglés es obligatoria para publicar.')
    if (!input.categoryId) errors.push('Selecciona una categoría válida para publicar.')
    if (!prices.some((price) => money(price.amount) && price.labelEn.trim() && price.labelEs.trim())) {
      errors.push('Agrega al menos un precio mayor que cero para publicar.')
    }
    const cover = input.photos[0]
    if (!cover?.storagePath && !cover?.file) errors.push('Sube una fotografía de portada para publicar.')
  }

  return [...new Set(errors)]
}
