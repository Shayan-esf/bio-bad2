import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { detectTodayEvents } from './smart-events-detector.js'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import { bwSheet } from '@app/sheets.jsx'
import WorkoutRoutinePreviewSheet from './WorkoutRoutinePreviewSheet.jsx'

// A copy this browser has only just become someone's — a first sign-up, a sign-in on a new phone, a
// return after a sign-out — keeps the reminders quiet for a day so the fresh screen stays calm. The
// grace is spent once per sign-in: a reload of a session already owned here leaves the window alone.
const QUIET_OWNER_KEY = 'biopod_reminders_quiet_owner'
const QUIET_UNTIL_KEY = 'biopod_reminders_quiet_until'
const QUIET_MS = 24 * 60 * 60 * 1000

function remindersQuietMs() {
  try {
    const owner = localStorage.getItem('gym_owner')
    if (!owner) return 0
    if (localStorage.getItem(QUIET_OWNER_KEY) !== owner) {
      localStorage.setItem(QUIET_OWNER_KEY, owner)
      localStorage.setItem(QUIET_UNTIL_KEY, String(Date.now() + QUIET_MS))
    }
    const until = parseInt(localStorage.getItem(QUIET_UNTIL_KEY) || '0', 10)
    return Number.isNaN(until) ? 0 : Math.max(0, until - Date.now())
  } catch {
    return 0
  }
}

export function useSmartEvents({
  S,
  todayRoutines = [],
  doneToday = null,
  todayName = '',
  onToday = () => {},
}) {
  const nav = useNavigate()
  const openSheet = useUI(s => s.openSheet)
  const isFa = baseLang(getLang()) === 'fa'
  const today = todayISO()

  const [rules, setRules] = useState([])

  // Load configured remarketing rules from server
  useEffect(() => {
    let alive = true
    api('/api/remarketing/rules')
      .then(res => {
        if (alive && res?.rules && Array.isArray(res.rules)) {
          setRules(res.rules)
        }
      })
      .catch(() => {})
    return () => { alive = false }
  }, [])

  // Session-based dismissal
  const [dismissed, setDismissed] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('biopod_dismissed_smart_events') || '[]')
    } catch {
      return []
    }
  })

  // Detect active real-time events from state & rules
  const rawEvents = useMemo(() => {
    return detectTodayEvents({
      S,
      today,
      currentHour: new Date().getHours(),
      todayRoutines,
      doneToday,
      todayName,
      rules,
    })
  }, [S, today, todayRoutines, doneToday, todayName, rules])

  // Filter out dismissed items, and everything at all during a fresh sign-in's quiet day
  const [quietMs] = useState(remindersQuietMs)

  const activeEvents = useMemo(() => {
    if (quietMs > 0) return []
    return rawEvents.filter(e => !dismissed.includes(e.id))
  }, [rawEvents, dismissed, quietMs])

  const [currentIndex, setCurrentIndex] = useState(0)

  // Clamp index if list shrinks
  const safeIndex = activeEvents.length > 0 ? currentIndex % activeEvents.length : 0
  const currentEvent = activeEvents[safeIndex]

  const handleDismiss = (e, eventId) => {
    e.stopPropagation()
    const next = [...dismissed, eventId]
    setDismissed(next)
    try {
      sessionStorage.setItem('biopod_dismissed_smart_events', JSON.stringify(next))
    } catch {}
    if (currentIndex >= activeEvents.length - 1) {
      setCurrentIndex(Math.max(0, activeEvents.length - 2))
    }
  }

  const handleAction = e => {
    e.stopPropagation()
    if (currentEvent.discountCode) {
      try {
        navigator.clipboard.writeText(currentEvent.discountCode)
      } catch {}
    }
    if (currentEvent.actionType === 'workout') {
      openSheet(close => (
        <WorkoutRoutinePreviewSheet
          close={close}
          todayRoutines={todayRoutines}
          todayName={todayName}
          S={S}
          onStartWorkout={() => {
            onToday()
          }}
        />
      ))
    } else if (
      currentEvent.actionType === 'weight' ||
      currentEvent.category === 'weight' ||
      currentEvent.id === 'weight_overdue' ||
      currentEvent.id === 'weight_initial' ||
      currentEvent.route === '/weight'
    ) {
      bwSheet()
    } else if (currentEvent.route) {
      nav(currentEvent.route)
    }
  }

  const handleNext = e => {
    e.stopPropagation()
    setCurrentIndex(prev => (prev + 1) % activeEvents.length)
  }

  const handlePrev = e => {
    e.stopPropagation()
    setCurrentIndex(prev => (prev - 1 + activeEvents.length) % activeEvents.length)
  }

  return {
    isFa,
    activeEvents,
    safeIndex,
    currentEvent,
    handleDismiss,
    handleAction,
    handleNext,
    handlePrev,
  }
}