import { contactSettings } from '@/features/settings/contact'
import { translate, type MessageKey } from '@/i18n/messages'
import type { AppLanguage } from '@/types/language'

export type TourInquiry = {
  name: string
}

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

function text(
  templates: WhatsAppTemplates | null | undefined,
  key: WhatsAppTemplateKey,
  language: AppLanguage,
  values?: Record<string, string>,
) {
  const stored = templates?.[key]?.[language]?.trim()
  const pattern = stored || translate(language, templateMessages[key])
  if (!values) return pattern
  return Object.entries(values).reduce(
    (message, [name, value]) => message.replaceAll(`{${name}}`, value),
    pattern,
  )
}

export function generalBookingMessage(
  language: AppLanguage = 'en',
  templates?: WhatsAppTemplates | null,
) {
  return text(templates, 'general', language)
}

export function tourInquiryMessage(
  tour: TourInquiry,
  option?: string,
  language: AppLanguage = 'en',
  templates?: WhatsAppTemplates | null,
) {
  const selection = option ? text(templates, 'option', language, { option }) : ''
  return text(templates, 'tour', language, { name: tour.name, option: selection })
}

export function accommodationMessage(
  language: AppLanguage = 'en',
  templates?: WhatsAppTemplates | null,
) {
  return text(templates, 'accommodation', language)
}

export function diningMessage(language: AppLanguage = 'en', templates?: WhatsAppTemplates | null) {
  return text(templates, 'dining', language)
}

export function itineraryMessage(
  language: AppLanguage = 'en',
  templates?: WhatsAppTemplates | null,
) {
  return text(templates, 'itinerary', language)
}

export function contactMessage(language: AppLanguage = 'en', templates?: WhatsAppTemplates | null) {
  return text(templates, 'contact', language)
}

export function whatsappHref(message: string, number: string = contactSettings.whatsappNumber) {
  const digits = number.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
