import { contactSettings } from '@/features/settings/contact'
import { translate } from '@/i18n/messages'
import type { AppLanguage } from '@/types/language'

export type TourInquiry = {
  name: string
}

export function generalBookingMessage(language: AppLanguage = 'en') {
  return translate(language, 'whatsapp.general')
}

export function tourInquiryMessage(
  tour: TourInquiry,
  option?: string,
  language: AppLanguage = 'en',
) {
  const selection = option ? translate(language, 'whatsapp.option', { option }) : ''
  return translate(language, 'whatsapp.tour', { name: tour.name, option: selection })
}

export function accommodationMessage(language: AppLanguage = 'en') {
  return translate(language, 'whatsapp.accommodation')
}

export function diningMessage(language: AppLanguage = 'en') {
  return translate(language, 'whatsapp.dining')
}

export function itineraryMessage(language: AppLanguage = 'en') {
  return translate(language, 'whatsapp.itinerary')
}

export function contactMessage(language: AppLanguage = 'en') {
  return translate(language, 'whatsapp.contact')
}

export function whatsappHref(message: string, number: string = contactSettings.whatsappNumber) {
  const digits = number.replace(/\D/g, '')
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
