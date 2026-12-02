import { useEffect } from 'react'
import { brand } from '@/constants/brand'

export type PageMeta = {
  title: string
  description: string
  path: string
  image?: string
  imageAlt?: string
  index?: boolean
  locale?: 'en_US' | 'es_CR'
  structuredData?: unknown
}

function siteOrigin() {
  const configured = import.meta.env.VITE_SITE_URL?.trim().replace(/\/$/, '')
  if (configured) return configured
  return window.location.origin
}

function absolute(pathOrUrl: string, origin: string) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  return new URL(pathOrUrl, origin).toString()
}

function meta(attribute: 'name' | 'property', key: string, content: string) {
  const selector = `meta[${attribute}="${key}"]`
  let element = document.head.querySelector(selector)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.append(element)
  }
  element.setAttribute('content', content)
}

function removeMeta(attribute: 'name' | 'property', key: string) {
  document.head.querySelector(`meta[${attribute}="${key}"]`)?.remove()
}

function canonical(href: string) {
  let element = document.head.querySelector('link[rel="canonical"]')
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', 'canonical')
    document.head.append(element)
  }
  element.setAttribute('href', href)
}

function structuredData(value: unknown) {
  let element = document.getElementById('morpho-structured-data')
  if (!value) {
    element?.remove()
    return
  }
  if (!element) {
    element = document.createElement('script')
    element.id = 'morpho-structured-data'
    element.setAttribute('type', 'application/ld+json')
    document.head.append(element)
  }
  element.textContent = JSON.stringify(value).replace(/</g, '\\u003c')
}

export function usePageMeta({ title, description, path, image, imageAlt, index = true, locale = 'en_US', structuredData: data }: PageMeta) {
  const serializedData = JSON.stringify(data ?? null)
  useEffect(() => {
    const origin = siteOrigin()
    const url = absolute(path, origin)
    document.title = title === brand.name ? brand.name : `${title} · ${brand.name}`
    meta('name', 'description', description)
    meta('name', 'robots', index ? 'index,follow' : 'noindex,nofollow')
    canonical(url)
    meta('property', 'og:title', document.title)
    meta('property', 'og:description', description)
    meta('property', 'og:url', url)
    meta('property', 'og:type', 'website')
    meta('property', 'og:site_name', brand.name)
    meta('property', 'og:locale', locale)
    meta('name', 'twitter:card', image ? 'summary_large_image' : 'summary')
    meta('name', 'twitter:title', document.title)
    meta('name', 'twitter:description', description)
    if (image) {
      const imageUrl = absolute(image, origin)
      meta('property', 'og:image', imageUrl)
      meta('property', 'og:image:alt', imageAlt || title)
      meta('name', 'twitter:image', imageUrl)
      meta('name', 'twitter:image:alt', imageAlt || title)
    } else {
      removeMeta('property', 'og:image')
      removeMeta('property', 'og:image:alt')
      removeMeta('name', 'twitter:image')
      removeMeta('name', 'twitter:image:alt')
    }
    structuredData(serializedData === 'null' ? undefined : JSON.parse(serializedData))
  }, [description, image, imageAlt, index, locale, path, serializedData, title])
}
