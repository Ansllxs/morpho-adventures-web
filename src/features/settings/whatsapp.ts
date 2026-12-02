import { contactSettings } from '@/features/settings/contact'
import { translate, type MessageKey } from '@/i18n/messages'
import type { AppLanguage } from '@/types/language'

export const whatsappTemplateKeys = [
  'general',
  'tour',
  'option',
  'accommodation',
  'dining',
  'itinerary',
  'contact',
] as const

export type WhatsAppTemplateKey = (typeof whatsappTemplateKeys)[number]

export type WhatsAppTemplates = Record<WhatsAppTemplateKey, { en: string; es: string }>

const templateMessages: Record<WhatsAppTemplateKey, MessageKey> = {
  general: 'whatsapp.general',
  tour: 'whatsapp.tour',
  option: 'whatsapp.option',
  accommodation: 'whatsapp.accommodation',
  dining: 'whatsapp.dining',
  itinerary: 'whatsapp.itinerary',
  contact: 'whatsapp.contact',
}

export function builtinWhatsAppTemplates(): WhatsAppTemplates {
  return Object.fromEntries(
    whatsappTemplateKeys.map((key) => [
      key,
      {
        en: translate('en', templateMessages[key]),
        es: translate('es', templateMessages[key]),
      },
    ]),
  ) as WhatsAppTemplates
}

export function parseWhatsAppTemplates(value: unknown): WhatsAppTemplates | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const source = value as Record<string, unknown>
  const templates = builtinWhatsAppTemplates()
  let found = false
  for (const key of whatsappTemplateKeys) {
    const entry = source[key]
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue
    const localized = entry as Record<string, unknown>
    const english = typeof localized.en === 'string' ? localized.en.trim() : ''
    const spanish = typeof localized.es === 'string' ? localized.es.trim() : ''
    if (english || spanish) found = true
    templates[key] = {
      en: english || templates[key].en,
      es: spanish || templates[key].es,
    }
  }
  return found ? templates : null
}

export function whatsappMessage(language: AppLanguage = 'en') {
  return translate(language, 'whatsapp.general')
}

export function whatsappHref(message: string, number: string = contactSettings.whatsappNumber) {
  const digits = number.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
