import type { Json } from '@/lib/database.types'
import { supabase } from '@/lib/supabase'
import {
  builtinWhatsAppTemplates,
  parseWhatsAppTemplates,
  whatsappTemplateKeys,
  type WhatsAppTemplates,
} from '@/features/settings/whatsapp'

export type ContactDraft = {
  whatsappNumber: string
  email: string
  location: string
  hours: string
  instagram: string
  facebook: string
  templates: WhatsAppTemplates
}

function client() {
  if (!supabase) throw new Error('Supabase no está configurado.')
  return supabase
}

export function emptyContactDraft(): ContactDraft {
  return {
    whatsappNumber: '',
    email: '',
    location: '',
    hours: '',
    instagram: '',
    facebook: '',
    templates: builtinWhatsAppTemplates(),
  }
}

export function validateContactDraft(draft: ContactDraft) {
  const errors: string[] = []
  const digits = draft.whatsappNumber.replace(/\D/g, '')
  if (!/^[0-9]{8,15}$/.test(digits)) {
    errors.push('El WhatsApp debe tener entre 8 y 15 dígitos, incluido el código de país.')
  }
  if (!draft.location.trim()) errors.push('La ubicación es obligatoria.')
  if (draft.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
    errors.push('El correo no tiene un formato válido.')
  }
  if (draft.instagram.trim() && !normalizeInstagram(draft.instagram)) {
    errors.push('Instagram debe ser un usuario, como @morphoadventures_, o un enlace de instagram.com.')
  }
  if (draft.facebook.trim() && !normalizeFacebook(draft.facebook)) {
    errors.push('Facebook debe ser un enlace de facebook.com.')
  }
  for (const key of whatsappTemplateKeys) {
    const english = draft.templates[key].en.trim()
    const spanish = draft.templates[key].es.trim()
    if (!english || !spanish) {
      errors.push('Cada mensaje de WhatsApp necesita texto en español y en inglés.')
      break
    }
  }
  if (draft.templates.tour.en.trim() && !draft.templates.tour.en.includes('{name}')) {
    errors.push('El mensaje de tour en inglés debe incluir {name}.')
  }
  if (draft.templates.tour.es.trim() && !draft.templates.tour.es.includes('{name}')) {
    errors.push('El mensaje de tour en español debe incluir {name}.')
  }
  if (draft.templates.option.en.trim() && !draft.templates.option.en.includes('{option}')) {
    errors.push('El complemento de precio en inglés debe incluir {option}.')
  }
  if (draft.templates.option.es.trim() && !draft.templates.option.es.includes('{option}')) {
    errors.push('El complemento de precio en español debe incluir {option}.')
  }
  return errors
}

function normalizeInstagram(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return null
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const url = new URL(trimmed)
      if (!/(^|\.)instagram\.com$/i.test(url.hostname)) return null
      const handle = url.pathname.split('/').filter(Boolean)[0]
      if (!handle || !/^[\w.]+$/.test(handle)) return null
      return { handle: `@${handle}`, url: `https://www.instagram.com/${handle}/` }
    } catch {
      return null
    }
  }
  const handle = trimmed.replace(/^@/, '')
  if (!/^[\w.]+$/.test(handle)) return null
  return { handle: `@${handle}`, url: `https://www.instagram.com/${handle}/` }
}

function normalizeFacebook(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return null
  try {
    const url = new URL(trimmed)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    if (!/(^|\.)(facebook\.com|fb\.com|fb\.me)$/i.test(url.hostname)) return null
    return url.toString()
  } catch {
    return null
  }
}

export async function loadContactDraft(): Promise<ContactDraft> {
  const { data, error } = await client()
    .from('site_settings')
    .select('whatsapp_number, whatsapp_display, instagram_handle, instagram_url, email, location, hours, facebook_url, whatsapp_templates')
    .eq('id', 1)
    .maybeSingle()
  if (error || !data) throw new Error('No se pudo cargar la configuración. Revisa la conexión e inténtalo de nuevo.')
  return {
    whatsappNumber: data.whatsapp_display || data.whatsapp_number,
    email: data.email ?? '',
    location: data.location,
    hours: data.hours ?? '',
    instagram: data.instagram_handle || data.instagram_url || '',
    facebook: data.facebook_url ?? '',
    templates: parseWhatsAppTemplates(data.whatsapp_templates) ?? builtinWhatsAppTemplates(),
  }
}

function templatesMatchBuiltin(templates: WhatsAppTemplates) {
  const builtin = builtinWhatsAppTemplates()
  return whatsappTemplateKeys.every(
    (key) =>
      templates[key].en.trim() === builtin[key].en.trim() &&
      templates[key].es.trim() === builtin[key].es.trim(),
  )
}

export async function saveContactDraft(draft: ContactDraft) {
  const errors = validateContactDraft(draft)
  if (errors.length > 0) throw new Error(errors.join(' '))
  const instagram = normalizeInstagram(draft.instagram)
  const facebook = normalizeFacebook(draft.facebook)
  const digits = draft.whatsappNumber.replace(/\D/g, '')
  const { error } = await client()
    .from('site_settings')
    .update({
      whatsapp_number: digits,
      whatsapp_display: draft.whatsappNumber.trim(),
      email: draft.email.trim() || null,
      location: draft.location.trim(),
      hours: draft.hours.trim() || null,
      instagram_handle: instagram?.handle ?? null,
      instagram_url: instagram?.url ?? null,
      facebook_url: facebook,
      whatsapp_templates: templatesMatchBuiltin(draft.templates)
        ? null
        : (draft.templates as unknown as Json),
    })
    .eq('id', 1)
  if (error) {
    if (error.code === '42501' || error.code === 'PGRST301') {
      throw new Error('La sesión expiró o no tiene permiso para guardar la configuración.')
    }
    throw new Error('No se pudo guardar la configuración. Revisa la conexión e inténtalo de nuevo.')
  }
}
