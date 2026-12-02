function cleanListItem(value: string) {
  const trimmed = value.trim().replace(/^[-•]\s*/, '').replace(/[.;,]+$/g, '').trim()
  if (!trimmed) return ''
  return trimmed.charAt(0).toLocaleUpperCase('es') + trimmed.slice(1)
}

function conjunctionParts(value: string) {
  const parts = value.split(/\s+\b(?:and|y|e)\b\s+/i)
  return parts.length === 2 && parts.every((part) => part.trim().length > 1) ? parts : [value]
}

export function splitListText(value: string) {
  const source = value.trim()
  if (!source) return null
  const commaParts = source.split(',')
  const pieces = commaParts.flatMap((part, index) => {
    const text = part.trim()
    if (!text) return []
    if (commaParts.length === 1 || index === commaParts.length - 1) return conjunctionParts(text)
    return [text]
  })
  const items = pieces.map(cleanListItem).filter(Boolean)
  return items.length > 1 ? items : null
}
