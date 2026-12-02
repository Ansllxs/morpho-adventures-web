import type { AdminPrice } from '@/features/admin/tours'

export type PriceLabelOption = {
  id: string
  es: string
  en: string
  esAliases: string[]
  enAliases: string[]
}

export const priceLabelOptions: PriceLabelOption[] = [
  { id: 'person', es: 'Por persona', en: 'Per person', esAliases: ['por persona'], enAliases: ['per person'] },
  { id: 'individual', es: 'Individual', en: 'Individual', esAliases: ['individual'], enAliases: ['individual', 'single'] },
  { id: 'double', es: 'Doble (2 personas)', en: 'Double (2 people)', esAliases: ['doble', 'doble (2 personas)'], enAliases: ['double', 'double (2 people)'] },
  { id: 'group', es: 'Por grupo', en: 'Per group', esAliases: ['por grupo'], enAliases: ['per group'] },
  { id: 'adult', es: 'Por adulto', en: 'Per adult', esAliases: ['por adulto'], enAliases: ['per adult'] },
  { id: 'child', es: 'Por niño', en: 'Per child', esAliases: ['por nino', 'por niño'], enAliases: ['per child'] },
  { id: 'vehicle', es: 'Por vehículo', en: 'Per vehicle', esAliases: ['por vehiculo', 'por vehículo'], enAliases: ['per vehicle'] },
]

const defaultOption = priceLabelOptions[0]

function normalize(value: string) {
  return value
    .trim()
    .toLocaleLowerCase('es')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
}

function optionById(id: string) {
  return priceLabelOptions.find((option) => option.id === id) ?? defaultOption
}

function matchesLabel(label: string, aliases: string[]) {
  const value = normalize(label)
  return value.length > 0 && aliases.some((alias) => normalize(alias) === value)
}

export function priceLabelChoice(price: Pick<AdminPrice, 'labelEs' | 'labelEn'>) {
  const spanish = price.labelEs.trim()
  const english = price.labelEn.trim()
  if (!spanish && !english) return defaultOption.id

  const matches = priceLabelOptions.filter((option) => {
    const spanishMatches = matchesLabel(spanish, option.esAliases)
    const englishMatches = matchesLabel(english, option.enAliases)
    if (spanish && english) return spanishMatches && englishMatches
    return spanishMatches || englishMatches
  })

  return matches.length === 1 ? matches[0].id : 'legacy'
}

export function priceWithLabelChoice(price: AdminPrice, choice: string): AdminPrice {
  if (choice === 'legacy') return price
  const option = optionById(choice)
  return { ...price, labelEs: option.es, labelEn: option.en }
}

export function resolvedPriceLabels(price: Pick<AdminPrice, 'labelEs' | 'labelEn'>) {
  const choice = priceLabelChoice(price)
  if (choice === 'legacy') {
    return { labelEs: price.labelEs.trim(), labelEn: price.labelEn.trim() }
  }
  const option = optionById(choice)
  return { labelEs: option.es, labelEn: option.en }
}

export function blankPriceLabels() {
  return { labelEs: defaultOption.es, labelEn: defaultOption.en }
}
