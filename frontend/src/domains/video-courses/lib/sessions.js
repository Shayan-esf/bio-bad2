import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/* A session can carry a video, a text lesson, or both. Locked rows hide the actual url/body but
   still report hasVideo/hasText so the catalog can label the content type without leaking it. */
export function sessionKind(session) {
  const video = !!String(session?.videoUrl || '').trim() || !!session?.hasVideo
  const text = !!String(session?.textContent || '').trim() || !!session?.hasText
  if (video && text) return 'mixed'
  if (text) return 'text'
  return 'video'
}

export const KIND_LABEL = { video: 'ویدیو', text: 'متن', mixed: 'ویدیو + متن' }
export const KIND_ICON = { video: 'video', text: 'courseReading', mixed: 'layers' }

export function isOpenable(session) {
  if (session?.locked) return false
  return sessionKind(session) !== 'video' || !!String(session?.videoUrl || '').trim()
}

/* Group sessions into chapters by title, preserving the order each chapter first appears in.
   Sessions without a chapter land in a single untitled bucket. A course with no chapters at all
   yields one untitled group, which the UI renders as a flat list. */
export function groupSessions(sessions = []) {
  const groups = []
  const byTitle = new Map()
  for (const session of sessions) {
    const title = String(session?.chapter || '').trim()
    if (!byTitle.has(title)) {
      const group = { title, sessions: [] }
      byTitle.set(title, group)
      groups.push(group)
    }
    byTitle.get(title).sessions.push(session)
  }
  return groups
}

export function groupDuration(sessions = []) {
  return sessions.reduce((sum, s) => sum + (Number(s.durationSec) || 0), 0)
}

export function chapterLabel(index) {
  return `فصل ${toPersianDigits(index + 1)}`
}