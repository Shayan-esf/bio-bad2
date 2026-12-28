import { t } from '@shared/lib/i18n/i18n-core.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const PREFIX_RE = /^(?:(?:روز|جلسهٔ?|بخش)\s+[\u0600-\u06FF\d]+|(?:day|session|workout)\s+[a-z0-9]+)\s*(?:[:：]|[-–—]\s+|\s+[-–—]\s+)/i
const PREFIX_ONLY_RE = /^((?:روز|جلسهٔ?|بخش)\s+[\u0600-\u06FF\d]+|(?:day|session|workout)\s+[a-z0-9]+)/i
const LIST_SPLIT_RE = /(?:[،,/·|&]|\s+(?:و|and)\s+)/i

function stripPrefix(raw) {
  const trimmed = raw.trim()
  const match = trimmed.match(PREFIX_RE)
  if (!match) return { prefix: null, body: trimmed }
  const body = trimmed.slice(match[0].length).trim()
  if (!body) return { prefix: null, body: trimmed }
  const prefixMatch = match[0].match(PREFIX_ONLY_RE)
  return {
    prefix: prefixMatch ? prefixMatch[1].trim() : null,
    body,
  }
}

function splitTopLevelItems(text) {
  // Avoid splitting inside parentheses (e.g. "کششی (پشت، زیربغل)")
  if (/[()]/.test(text)) {
    const parenMatch = text.match(/^(.+?)\s*\(([^)]+)\)\s*$/)
    if (parenMatch && text.length > 24) {
      return [parenMatch[1].trim()]
    }
    return [text.trim()]
  }
  return text
    .split(LIST_SPLIT_RE)
    .map(part => part.trim())
    .filter(Boolean)
}

/**
 * Compacts verbose routine names for the HeroHeader so the card title stays crisp on one line.
 * Example: "روز دوم: زیربغل، پشت، کول، شکم و هوازی" -> { title: "زیربغل، پشت +۳", prefix: "روز دوم" }
 */
export function compactHeroTitle(name, isFa = true) {
  const raw = typeof name === 'string' ? name.trim() : ''
  if (!raw) return { title: '', prefix: null }

  const segments = raw.includes(' + ')
    ? raw.split(/\s+\+\s+/).map(s => s.trim()).filter(Boolean)
    : [raw]

  if (segments.length > 1) {
    const items = []
    segments.forEach(seg => {
      const { body } = stripPrefix(seg)
      items.push(...splitTopLevelItems(body))
    })
    if (items.length >= 3) {
      const rest = items.length - 2
      const sep = isFa ? '، ' : ', '
      const suffix = isFa ? `+${toPersianDigits(rest)}` : `+${rest}`
      return { title: `${items[0]}${sep}${items[1]} ${suffix}`, prefix: null }
    }
    return { title: items.join(' + '), prefix: null }
  }

  const { prefix, body } = stripPrefix(raw)
  const items = splitTopLevelItems(body)

  if (items.length >= 3) {
    const rest = items.length - 2
    const sep = isFa ? '، ' : ', '
    const suffix = isFa ? `+${toPersianDigits(rest)}` : `+${rest}`
    return {
      title: `${items[0]}${sep}${items[1]} ${suffix}`,
      prefix,
    }
  }

  return {
    title: items.length === 1 ? items[0] : body,
    prefix,
  }
}
