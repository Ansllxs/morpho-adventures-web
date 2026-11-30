import { contactSettings } from '@/features/settings/contact'

export type TourInquiry = {
  name: string
}

export function generalBookingMessage() {
  return contactSettings.generalMessage
}

export function tourInquiryMessage(tour: TourInquiry, option?: string) {
  const selection = option ? `, ${option} option` : ''
  return `Hello! I'm interested in the ${tour.name} tour${selection}. Could you please provide more information about availability and booking?`
}

export function accommodationMessage() {
  return "Hello! I'm interested in finding accommodation in La Fortuna. Could you please help me explore available options?"
}

export function diningMessage() {
  return "Hello! I'd like more information about your restaurant recommendations and reservation assistance in La Fortuna."
}

export function itineraryMessage() {
  return "Hello! I'm planning a trip to Costa Rica and would love your help creating a personalized itinerary. Could you please provide more information?"
}

export function contactMessage() {
  return "Hello! I'd like more information about Morpho Adventures and your services."
}

export function whatsappHref(message: string) {
  const number = contactSettings.whatsappNumber.replace(/\D/g, '')
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
