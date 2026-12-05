import { useCallback, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'vc_progress_v1'
const BOOKMARKS_KEY = 'vc_bookmarks_v1'

function readStore(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : fallback
  } catch {
    return fallback
  }
}

function writeStore(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function getCourseProgressSummary(courseId, totalSessions = 0) {
  if (!courseId || totalSessions <= 0) return { completedCount: 0, percent: 0, lastSessionId: '' }
  const all = readStore(STORAGE_KEY, {})
  const entry = all[courseId]
  const completedCount = Array.isArray(entry?.completedIds) ? Math.min(entry.completedIds.length, totalSessions) : 0
  const percent = Math.round((completedCount / totalSessions) * 100)
  return {
    completedCount,
    percent,
    lastSessionId: entry?.lastSessionId || '',
  }
}

export function useCourseBookmarks() {
  const [ids, setIds] = useState(() => {
    const stored = readStore(BOOKMARKS_KEY, [])
    return Array.isArray(stored) ? stored : []
  })

  const toggle = useCallback(courseId => {
    if (!courseId) return false
    let added = false
    setIds(prev => {
      const has = prev.includes(courseId)
      added = !has
      const next = has ? prev.filter(id => id !== courseId) : [courseId, ...prev]
      writeStore(BOOKMARKS_KEY, next)
      return next
    })
    return added
  }, [])

  const isBookmarked = useCallback(courseId => ids.includes(courseId), [ids])

  return { bookmarkedIds: ids, toggleBookmark: toggle, isBookmarked }
}

const EMPTY_ENTRY = { completedIds: [], lastSessionId: '', positions: {}, notes: {} }

export function useCourseProgress(courseId, sessions = []) {
  const [entry, setEntry] = useState(() => {
    if (!courseId) return EMPTY_ENTRY
    const all = readStore(STORAGE_KEY, {})
    return { ...EMPTY_ENTRY, ...(all[courseId] || {}) }
  })

  useEffect(() => {
    if (!courseId) {
      setEntry(EMPTY_ENTRY)
      return
    }
    const all = readStore(STORAGE_KEY, {})
    setEntry({ ...EMPTY_ENTRY, ...(all[courseId] || {}) })
  }, [courseId])

  const persist = useCallback(updater => {
    if (!courseId) return
    setEntry(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater
      const all = readStore(STORAGE_KEY, {})
      all[courseId] = next
      writeStore(STORAGE_KEY, all)
      return next
    })
  }, [courseId])

  const completedSet = useMemo(() => new Set(Array.isArray(entry.completedIds) ? entry.completedIds : []), [entry.completedIds])

  const toggleCompleted = useCallback(sessionId => {
    if (!sessionId) return
    persist(prev => {
      const list = Array.isArray(prev.completedIds) ? prev.completedIds : []
      const exists = list.includes(sessionId)
      const completedIds = exists ? list.filter(id => id !== sessionId) : [...list, sessionId]
      return { ...prev, completedIds }
    })
  }, [persist])

  const markCompleted = useCallback(sessionId => {
    if (!sessionId) return
    persist(prev => {
      const list = Array.isArray(prev.completedIds) ? prev.completedIds : []
      if (list.includes(sessionId)) return prev
      return { ...prev, completedIds: [...list, sessionId] }
    })
  }, [persist])

  const setLastSession = useCallback(sessionId => {
    if (!sessionId) return
    persist(prev => (prev.lastSessionId === sessionId ? prev : { ...prev, lastSessionId: sessionId }))
  }, [persist])

  const savePosition = useCallback((sessionId, seconds) => {
    if (!sessionId) return
    const sec = Math.max(0, Math.floor(Number(seconds) || 0))
    persist(prev => {
      const prevSec = prev.positions?.[sessionId] || 0
      if (Math.abs(prevSec - sec) < 3 && sec !== 0) return prev
      return { ...prev, positions: { ...(prev.positions || {}), [sessionId]: sec } }
    })
  }, [persist])

  const saveNote = useCallback((sessionId, text) => {
    if (!sessionId) return
    persist(prev => ({
      ...prev,
      notes: { ...(prev.notes || {}), [sessionId]: String(text || '').slice(0, 2000) },
    }))
  }, [persist])

  const validSessionIds = useMemo(() => new Set(sessions.map(s => s.id).filter(Boolean)), [sessions])
  const completedCount = useMemo(
    () => [...completedSet].filter(id => validSessionIds.has(id)).length,
    [completedSet, validSessionIds]
  )
  const totalCount = sessions.length
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const nextSession = useMemo(() => {
    const playable = sessions.filter(s => !s.locked && (s.videoUrl || s.textContent))
    if (playable.length === 0) return null
    if (entry.lastSessionId) {
      const last = playable.find(s => s.id === entry.lastSessionId)
      if (last && !completedSet.has(last.id)) return last
    }
    return playable.find(s => !completedSet.has(s.id)) || playable[0]
  }, [sessions, entry.lastSessionId, completedSet])

  return {
    completedSet,
    completedCount,
    totalCount,
    percent,
    lastSessionId: entry.lastSessionId || '',
    positions: entry.positions || {},
    notes: entry.notes || {},
    nextSession,
    toggleCompleted,
    markCompleted,
    setLastSession,
    savePosition,
    saveNote,
  }
}
