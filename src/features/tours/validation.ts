export type TextRow = {
  id: string
  value: string
}

export type ItineraryDraft = {
  id: string
  title: string
  detail: string
}

export type FaqDraft = {
  id: string
  question: string
  answer: string
}

export type TourDraftInput = {
  name: string
  nameEs: string
  categoryId: string
  summary: string
  summaryEs: string
  description: string
  location: string
  priceMode: 'single' | 'double'
  singlePrice: string
  doublePrice: string
  duration: string
  difficulty: string
  minimumAge: string
  minimumGroupSize: string
  transportation: string
  meals: string
  recommendations: string
  important: string
  departureTimes: TextRow[]
  highlights: TextRow[]
  included: TextRow[]
  excluded: TextRow[]
  whatToBring: TextRow[]
  requirements: TextRow[]
  itinerary: ItineraryDraft[]
  faqs: FaqDraft[]
}

function money(value: string) {
  return /^\d+(\.\d{1,2})?$/.test(value.trim())
}

export function validateTourDraft(input: TourDraftInput) {
  const errors: string[] = []
  if (!input.nameEs.trim()) errors.push('El nombre en español es obligatorio.')
  if (!input.name.trim()) errors.push('El nombre en inglés es obligatorio.')
  if (!input.categoryId) errors.push('Selecciona una categoría.')
  if (!input.summaryEs.trim()) errors.push('La descripción corta en español es obligatoria.')
  if (!input.summary.trim()) errors.push('La descripción corta en inglés es obligatoria.')
  if (!money(input.singlePrice)) errors.push('El precio debe ser un número en USD, por ejemplo 86 o 142.12.')
  if (input.priceMode === 'double' && !money(input.doublePrice)) {
    errors.push('El precio doble debe ser un número en USD.')
  }
  input.itinerary.forEach((entry, index) => {
    if (!entry.title.trim() && entry.detail.trim()) {
      errors.push(`La parada ${index + 1} del itinerario necesita un título.`)
    }
  })
  input.faqs.forEach((entry, index) => {
    const question = entry.question.trim()
    const answer = entry.answer.trim()
    if (question && !answer) errors.push(`La pregunta ${index + 1} necesita una respuesta.`)
    if (!question && answer) errors.push(`La respuesta ${index + 1} necesita una pregunta.`)
  })
  return errors
}

