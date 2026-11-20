/* Video courses: shaping and the one rule that matters — a paid session's video URL never leaves
   the server for a caller who has not paid for it. The catalog, the coach studio and the admin
   console all shape records through here so the redaction cannot drift between routes. */

// Matches the 30-day challenge gate: `premium` unlocks, the `plus` welcome trial does not.
export const PREMIUM_TIERS = new Set(['premium'])

const str = v => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '')
const clip = (v, max) => str(v).trim().slice(0, max)
const pick = (value, fallback) => (value !== undefined ? value : fallback)

export function safeUrl(value, max = 500) {
  const raw = str(value).trim()
  return /^(https?:\/\/|\/)/.test(raw) ? raw.slice(0, max) : ''
}

export function textList(arr, max = 12) {
  return Array.isArray(arr)
    ? arr.map(x => str(x).trim()).filter(Boolean).slice(0, max)
    : []
}

export function normalizeFaqs(arr) {
  if (!Array.isArray(arr)) return []
  return arr
    .map(f => ({ q: clip(f?.q, 200), a: clip(f?.a, 1000) }))
    .filter(f => f.q && f.a)
    .slice(0, 12)
}

export function normalizeSessions(raw, makeId) {
  if (!Array.isArray(raw)) return []
  const seen = new Set()
  const list = []
  for (const entry of raw.slice(0, 60)) {
    const title = clip(entry?.title, 160)
    if (!title) continue
    let id = str(entry?.id).trim()
    if (!/^vs_[A-Za-z0-9]+$/.test(id) || seen.has(id)) id = makeId()
    seen.add(id)
    const attachmentUrl = safeUrl(entry?.attachmentUrl || entry?.attachment?.url)
    list.push({
      id,
      title,
      description: clip(entry?.description, 800),
      chapter: clip(entry?.chapter, 120),
      videoUrl: safeUrl(entry?.videoUrl),
      textContent: clip(entry?.textContent, 20000),
      durationSec: Math.max(0, Math.min(43200, Math.round(Number(entry?.durationSec) || 0))),
      isPreview: !!entry?.isPreview,
      attachmentUrl,
      attachmentTitle: attachmentUrl ? clip(entry?.attachmentTitle || entry?.attachment?.title || 'فایل ضمیمه جلسه', 160) : '',
      attachmentType: attachmentUrl ? clip(entry?.attachmentType || entry?.attachment?.type || 'pdf', 30) : '',
    })
  }
  return list
}

export function normalizeAttachments(raw, makeId) {
  if (!Array.isArray(raw)) return []
  const seen = new Set()
  const list = []
  for (const entry of raw.slice(0, 30)) {
    const title = clip(entry?.title, 160)
    const url = safeUrl(entry?.url || entry?.downloadUrl)
    if (!title && !url) continue
    let id = str(entry?.id).trim()
    if (!/^att_[A-Za-z0-9]+$/.test(id) || seen.has(id)) {
      id = typeof makeId === 'function' ? makeId() : 'att_' + Math.random().toString(36).slice(2, 10)
    }
    seen.add(id)
    list.push({
      id,
      title: title || 'فایل ضمیمه',
      url,
      description: clip(entry?.description, 500),
      type: clip(entry?.type || 'pdf', 30),
      isPreview: !!entry?.isPreview,
    })
  }
  return list
}

export function normalizeCourseFields(body = {}, existing = null) {
  const prev = existing || {}
  const accent = str(pick(body.accentColor, prev.accentColor)).trim()
  return {
    title: clip(pick(body.title, prev.title), 150),
    subtitle: clip(pick(body.subtitle, prev.subtitle), 300),
    description: clip(pick(body.description, prev.description), 4000),
    badge: clip(pick(body.badge, prev.badge), 40),
    category: clip(pick(body.category, prev.category) || 'general', 30),
    categoryLabel: clip(pick(body.categoryLabel, prev.categoryLabel), 60),
    level: clip(pick(body.level, prev.level), 60),
    coverImage: safeUrl(pick(body.coverImage, prev.coverImage)),
    introVideoUrl: safeUrl(pick(body.introVideoUrl, prev.introVideoUrl)),
    price: Math.max(0, Math.round(Number(pick(body.price, prev.price)) || 0)),
    coachId: clip(pick(body.coachId, prev.coachId), 40),
    coachName: clip(pick(body.coachName, prev.coachName), 80),
    coachPhoto: safeUrl(pick(body.coachPhoto, prev.coachPhoto)),
    accentColor: /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : '#8b5cf6',
    tags: body.tags !== undefined ? textList(body.tags) : (Array.isArray(prev.tags) ? prev.tags : []),
    highlights: body.highlights !== undefined ? textList(body.highlights) : (Array.isArray(prev.highlights) ? prev.highlights : []),
    faqs: body.faqs !== undefined ? normalizeFaqs(body.faqs) : (Array.isArray(prev.faqs) ? prev.faqs : []),
    attachments: body.attachments !== undefined ? normalizeAttachments(body.attachments) : (Array.isArray(prev.attachments) ? prev.attachments : []),
  }
}

export function subscriptionTier(user, readStateCached) {
  if (!user || !user.id) return ''
  const S = readStateCached ? readStateCached(user.id) : null
  return (S && S.subscription && S.subscription.tier) || user.tier || 'basic'
}

export function courseAccess({ course, user, db, readStateCached }) {
  if (!(Number(course.price) > 0)) return 'free'
  if (!user || !user.id) return 'locked'
  if (PREMIUM_TIERS.has(subscriptionTier(user, readStateCached))) return 'premium'
  const owned = (db.videoCoursePurchases || []).some(
    p => p && p.userId === user.id && p.courseId === course.id && p.status === 'approved'
  )
  return owned ? 'purchased' : 'locked'
}

export function purchaseOf(course, user, db) {
  if (!user || !user.id) return null
  return (db.videoCoursePurchases || [])
    .filter(p => p && p.userId === user.id && p.courseId === course.id)
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))[0] || null
}

export function courseStats(course) {
  const sessions = Array.isArray(course.sessions) ? course.sessions : []
  return {
    sessionCount: sessions.length,
    totalDurationSec: sessions.reduce((sum, s) => sum + (Number(s.durationSec) || 0), 0),
  }
}

export function toSummary(course, { access, purchaseStatus }) {
  return {
    id: course.id,
    title: course.title,
    subtitle: course.subtitle || '',
    badge: course.badge || '',
    category: course.category || '',
    categoryLabel: course.categoryLabel || '',
    level: course.level || '',
    coverImage: course.coverImage || '',
    introVideoUrl: course.introVideoUrl || '',
    price: Number(course.price) || 0,
    coachId: course.coachId || '',
    coachName: course.coachName || '',
    coachPhoto: course.coachPhoto || '',
    // Provenance: an approved coach submission was published by the instructor themselves
    // (e.g. a course they ran outside); anything else was entered by the admin team.
    source: course.sourceSubmissionId ? 'coach' : 'admin',
    accentColor: course.accentColor || '#8b5cf6',
    tags: Array.isArray(course.tags) ? course.tags : [],
    highlights: Array.isArray(course.highlights) ? course.highlights : [],
    buyersCount: Number(course.buyersCount) || 0,
    active: course.active !== false,
    createdAt: course.createdAt || '',
    ...courseStats(course),
    access: access || 'locked',
    purchaseStatus: purchaseStatus || '',
  }
}

export function toDetail(course, { access, purchaseStatus }) {
  const unlocked = access !== 'locked'
  const sessions = (Array.isArray(course.sessions) ? course.sessions : []).map(session => {
    const open = unlocked || !!session.isPreview
    const shaped = {
      id: session.id,
      title: session.title,
      description: session.description || '',
      chapter: session.chapter || '',
      durationSec: Number(session.durationSec) || 0,
      isPreview: !!session.isPreview,
      locked: !open,
      hasVideo: !!session.videoUrl,
      hasText: !!session.textContent,
      hasAttachment: !!session.attachmentUrl,
      attachmentTitle: session.attachmentTitle || '',
      attachmentType: session.attachmentType || '',
    }
    if (open) {
      if (session.videoUrl) shaped.videoUrl = session.videoUrl
      if (session.textContent) shaped.textContent = session.textContent
      if (session.attachmentUrl) shaped.attachmentUrl = session.attachmentUrl
    }
    return shaped
  })
  const attachments = (Array.isArray(course.attachments) ? course.attachments : []).map(att => {
    const open = unlocked || !!att.isPreview
    const shaped = {
      id: att.id,
      title: att.title,
      description: att.description || '',
      type: att.type || 'pdf',
      isPreview: !!att.isPreview,
      locked: !open,
    }
    if (open && att.url) shaped.url = att.url
    return shaped
  })
  return {
    ...toSummary(course, { access, purchaseStatus }),
    description: course.description || '',
    faqs: Array.isArray(course.faqs) ? course.faqs : [],
    sessions,
    attachments,
  }
}
