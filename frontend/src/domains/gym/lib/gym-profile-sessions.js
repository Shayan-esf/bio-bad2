// Session records as the profile renders them: the admin form stores { title, time }, the seed
// also keeps { gender, days, note, private }, so both shapes collapse here instead of inside the
// schedule component.

function detectGender(text) {
  if (/بانو|زن|خانم|دختر/.test(text)) return 'women'
  if (/آقا|مرد|پسر/.test(text)) return 'men'
  return 'general'
}

// Sessions arrive in two shapes: the admin form stores { title, time }, the seed also keeps
// { gender, days, note, private } so a gym can describe men/women days and closures.
export function normalizeGymSessions(sessions) {
  return (Array.isArray(sessions) ? sessions : [])
    .map((raw, index) => {
      const item = typeof raw === 'string' ? { title: raw } : raw
      if (!item || typeof item !== 'object') return null
      const rawTitle = String(item.title || item.label || '').trim()
      const time = String(item.time || [item.start, item.end].filter(Boolean).join(' - ')).trim()
      const gender = ['women', 'men', 'general'].includes(item.gender) ? item.gender : detectGender(rawTitle)
      const days = Array.isArray(item.days)
        ? [...new Set(item.days.filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b)
        : []
      const title = rawTitle
        .replace(/بانوان|آقایان|خانم‌ها|آقاها|مردان|زنان/g, ' ')
        .replace(/مخصوص|ویژه|سانس/g, ' ')
        .replace(/[()·•\-–—]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
      return {
        id: item.id || `session-${index}`,
        title,
        rawTitle,
        time,
        gender,
        days,
        note: String(item.note || '').trim(),
        isPrivate: Boolean(item.private || item.isPrivate) || /خصوصی|اختصاصی|VIP/i.test(rawTitle),
      }
    })
    .filter(Boolean)
}

// A gym whose whole schedule is one gender is a women-only / men-only facility.
export function gymAudience(sessions) {
  const list = normalizeGymSessions(sessions)
  if (!list.length) return null
  const kinds = new Set(list.map(s => s.gender))
  if (kinds.size !== 1) return null
  const kind = [...kinds][0]
  return kind === 'women' || kind === 'men' ? kind : null
}
