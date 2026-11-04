import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { detectTodayEvents } from './smart-events-detector.js'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import { bwSheet } from '@app/sheets.jsx'
import WorkoutRoutinePreviewSheet from './WorkoutRoutinePreviewSheet.jsx'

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

  // Filter out dismissed items
  const activeEvents = useMemo(() => {
    return rawEvents.filter(e => !dismissed.includes(e.id))
  }, [rawEvents, dismissed])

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