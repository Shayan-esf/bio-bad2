const DAY_PREFIX_RE = /^((?:روز|جلسهٔ?|بخش)\s+[\u0600-\u06FF\d]+|(?:day|session|workout)\s+[a-z0-9]+)\s*(?:[:：]|[-–—]\s+|\s+[-–—]\s+)/i
const TRAILING_CARDIO_RE = /\s*(?:[،,]?\s*و\s+هوازی|[،,]\s*هوازی|[-–—]\s*هوازی|,?\s*(?:&|and|\+)\s*cardio|,\s*cardio|[-–—]\s*cardio)\s*$/i

export function parseRoutineTitle(name, isFa) {
  const raw = typeof name === 'string' ? name.trim() : ''
  if (!raw) return { sessionLabel: null, title: '' }
  const m = raw.match(DAY_PREFIX_RE)
  const sessionLabel = m ? (isFa ? m[1].trim().replace(/^روز\s+/, 'جلسه ') : m[1].trim()) : null
  const withoutPrefix = m ? (raw.slice(m[0].length).trim() || raw) : raw
  const withoutCardio = withoutPrefix.replace(TRAILING_CARDIO_RE, '').trim()
  return { sessionLabel, title: withoutCardio || withoutPrefix }
}

