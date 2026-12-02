type Choice = { id: string; es: string; en: string; esAliases: string[]; enAliases: string[] }

const difficultyOptions: Choice[] = [
  { id: 'easy', es: 'Fácil', en: 'Easy', esAliases: ['facil', 'fácil'], enAliases: ['easy'] },
  { id: 'moderate', es: 'Moderado', en: 'Moderate', esAliases: ['moderado', 'moderada'], enAliases: ['moderate'] },
  { id: 'difficult', es: 'Difícil', en: 'Difficult', esAliases: ['dificil', 'difícil'], enAliases: ['difficult', 'hard'] },
  { id: 'advanced', es: 'Avanzado', en: 'Advanced', esAliases: ['avanzado', 'avanzada'], enAliases: ['advanced'] },
]

const transportOptions: Choice[] = [
  { id: 'included', es: 'Incluido', en: 'Included', esAliases: ['incluido', 'incluida'], enAliases: ['included'] },
  {
    id: 'selected-areas',
    es: 'Transporte incluido en zonas seleccionadas',
    en: 'Transport included in selected areas',
    esAliases: ['transporte incluido en zonas seleccionadas'],
    enAliases: ['transport included in selected areas', 'transportation included in selected areas'],
  },
  { id: 'not-included', es: 'No incluido', en: 'Not included', esAliases: ['no incluido', 'no incluida'], enAliases: ['not included'] },
  {
    id: 'extra-cost',
    es: 'Disponible con costo adicional',
    en: 'Available for an additional cost',
    esAliases: ['disponible con costo adicional'],
    enAliases: ['available for an additional cost'],
  },
  {
    id: 'hotel-pickup',
    es: 'Recogida en el hotel incluida',
    en: 'Hotel pickup included',
    esAliases: ['recogida en el hotel incluida'],
    enAliases: ['hotel pickup included'],
  },
  {
    id: 'own-arrival',
    es: 'Llegada por cuenta propia',
    en: 'Arrive on your own',
    esAliases: ['llegada por cuenta propia'],
    enAliases: ['arrive on your own'],
  },
]

export const mealOptions: Choice[] = [
  { id: 'breakfast', es: 'Desayuno', en: 'Breakfast', esAliases: ['desayuno'], enAliases: ['breakfast'] },
  { id: 'lunch', es: 'Almuerzo', en: 'Lunch', esAliases: ['almuerzo'], enAliases: ['lunch'] },
  { id: 'dinner', es: 'Cena', en: 'Dinner', esAliases: ['cena'], enAliases: ['dinner'] },
  { id: 'snack', es: 'Merienda', en: 'Snack', esAliases: ['merienda'], enAliases: ['snack'] },
  { id: 'fruit', es: 'Frutas', en: 'Fruit', esAliases: ['frutas', 'fruta'], enAliases: ['fruit', 'fruits'] },
  { id: 'water', es: 'Agua', en: 'Water', esAliases: ['agua'], enAliases: ['water'] },
  { id: 'drinks', es: 'Bebidas', en: 'Drinks', esAliases: ['bebidas', 'bebida'], enAliases: ['drinks', 'beverages'] },
  {
    id: 'none',
    es: 'No incluye alimentación',
    en: 'No meals included',
    esAliases: ['no incluye alimentacion', 'no incluye alimentación'],
    enAliases: ['no meals included', 'meals not included'],
  },
]

export const difficultyChoices = difficultyOptions.map(({ id, es }) => ({ id, es }))
export const transportChoices = transportOptions.map(({ id, es }) => ({ id, es }))
const allAges = { es: 'Todas las edades', en: 'All ages' }
const allAgesAliases = {
  es: ['todas las edades', 'cualquier edad'],
  en: ['all ages', 'any age'],
}

function normalize(value: string) {
  return value.trim().toLocaleLowerCase('es').normalize('NFD').replace(/\p{M}/gu, '')
}

function choiceById(options: Choice[], id: string) {
  return options.find((option) => option.id === id)
}

function matches(value: string, aliases: string[]) {
  const text = normalize(value)
  return text.length > 0 && aliases.some((alias) => normalize(alias) === text)
}

function sharedChoice(spanish: string, english: string, options: Choice[]) {
  const es = spanish.trim()
  const en = english.trim()
  if (!es && !en) return ''
  const matchesOption = options.filter((option) => {
    const spanishMatches = matches(es, option.esAliases)
    const englishMatches = matches(en, option.enAliases)
    if (es && en) return spanishMatches && englishMatches
    return spanishMatches || englishMatches
  })
  return matchesOption.length === 1 ? matchesOption[0].id : 'legacy'
}

function pair(options: Choice[], id: string) {
  const option = choiceById(options, id)
  return option ? { es: option.es, en: option.en } : { es: '', en: '' }
}

export function difficultyChoice(spanish: string, english: string) {
  return sharedChoice(spanish, english, difficultyOptions)
}

export function difficultyPair(id: string) {
  return pair(difficultyOptions, id)
}

export function transportChoice(spanish: string, english: string) {
  return sharedChoice(spanish, english, transportOptions)
}

export function transportPair(id: string) {
  return pair(transportOptions, id)
}

function ageNumber(value: string) {
  return /^(?:[1-9]|[1-9]\d)$/.test(value.trim()) ? value.trim() : ''
}

export function ageChoice(spanish: string, english: string) {
  const es = spanish.trim()
  const en = english.trim()
  if (!es && !en) return ''
  const spanishAll = matches(es, allAgesAliases.es)
  const englishAll = matches(en, allAgesAliases.en)
  const spanishAge = ageNumber(es)
  const englishAge = ageNumber(en)
  if (es && en) {
    if (spanishAll && englishAll) return 'all'
    if (spanishAge && spanishAge === englishAge) return spanishAge
    return 'legacy'
  }
  if (spanishAll || englishAll) return 'all'
  return spanishAge || englishAge || 'legacy'
}

export function agePair(choice: string) {
  if (choice === 'all') return allAges
  if (ageNumber(choice)) return { es: choice, en: choice }
  return { es: '', en: '' }
}

export function participantChoice(spanish: string, english: string) {
  const es = spanish.trim()
  const en = english.trim()
  const spanishCount = /^[1-9]\d*$/.test(es) ? es : ''
  const englishCount = /^[1-9]\d*$/.test(en) ? en : ''
  if (!es && !en) return ''
  if (es && en) return spanishCount && spanishCount === englishCount ? spanishCount : 'legacy'
  return spanishCount || englishCount || 'legacy'
}

export function participantPair(value: string) {
  const count = /^[1-9]\d*$/.test(value) ? value : ''
  return { es: count, en: count }
}

function mealParts(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function mealIds(parts: string[], language: 'es' | 'en') {
  const ids = parts.map((part) => mealOptions.find((option) => matches(part, language === 'es' ? option.esAliases : option.enAliases))?.id)
  if (ids.some((id) => !id)) return null
  return [...new Set(ids.filter((id): id is string => Boolean(id)))]
}

export function mealChoice(spanish: string, english: string) {
  const es = mealParts(spanish)
  const en = mealParts(english)
  if (es.length === 0 && en.length === 0) return []
  const spanishIds = es.length ? mealIds(es, 'es') : null
  const englishIds = en.length ? mealIds(en, 'en') : null
  if (es.length && en.length) {
    if (!spanishIds || !englishIds) return 'legacy'
    const left = [...spanishIds].sort().join('|')
    const right = [...englishIds].sort().join('|')
    return left === right ? orderedMeals(spanishIds) : 'legacy'
  }
  const ids = spanishIds ?? englishIds
  return ids ? orderedMeals(ids) : 'legacy'
}

function orderedMeals(ids: string[]) {
  return mealOptions.map((option) => option.id).filter((id) => ids.includes(id))
}

export function mealPair(ids: string[]) {
  const selected = ids.includes('none') ? ['none'] : orderedMeals(ids.filter((id) => id !== 'none'))
  const options = mealOptions.filter((option) => selected.includes(option.id))
  return {
    es: options.map((option) => option.es).join(', '),
    en: options.map((option) => option.en).join(', '),
  }
}

export function toggleMeal(current: string[], id: string) {
  if (id === 'none') return current.includes('none') ? [] : ['none']
  const next = current.filter((item) => item !== 'none' && item !== id)
  return current.includes(id) ? next : orderedMeals([...next, id])
}

export function sharedFacts(spanish: {
  difficulty: string
  minimumAge: string
  minimumGroupSize: string
  transportation: string
  meals: string
}, english: {
  difficulty: string
  minimumAge: string
  minimumGroupSize: string
  transportation: string
  meals: string
}) {
  const nextSpanish = { ...spanish }
  const nextEnglish = { ...english }
  const difficulty = difficultyChoice(spanish.difficulty, english.difficulty)
  const age = ageChoice(spanish.minimumAge, english.minimumAge)
  const participants = participantChoice(spanish.minimumGroupSize, english.minimumGroupSize)
  const transport = transportChoice(spanish.transportation, english.transportation)
  const meals = mealChoice(spanish.meals, english.meals)
  if (difficulty !== 'legacy') {
    const text = difficultyPair(difficulty)
    nextSpanish.difficulty = text.es
    nextEnglish.difficulty = text.en
  }
  if (age !== 'legacy') {
    const text = agePair(age)
    nextSpanish.minimumAge = text.es
    nextEnglish.minimumAge = text.en
  }
  if (participants !== 'legacy') {
    const text = participantPair(participants)
    nextSpanish.minimumGroupSize = text.es
    nextEnglish.minimumGroupSize = text.en
  }
  if (transport !== 'legacy') {
    const text = transportPair(transport)
    nextSpanish.transportation = text.es
    nextEnglish.transportation = text.en
  }
  if (meals !== 'legacy') {
    const text = mealPair(meals)
    nextSpanish.meals = text.es
    nextEnglish.meals = text.en
  }
  return { spanish: nextSpanish, english: nextEnglish }
}
