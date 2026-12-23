import { useState, useEffect, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO, trRoutineName } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { effectiveRoutines, effectiveRoutineIds } from '@domains/workout/lib/history/history.js'
import { dayOverrideSheet, beginWorkout, bwSheet } from '@app/sheets.jsx'
import { detectTodayEvents } from '@domains/today/index.js'
import { fetchCheckins } from '@domains/today/lib/checkin-api.js'
import { isAddonActive } from '@domains/addons/index.js'
import { solarCoachNotice } from '@domains/solar/index.js'
import { DEFAULT_CHANGELOG } from '@shared/ui/ChangelogModal.jsx'
import { reminderTimes, scheduledOn } from '@domains/nutrition/lib/medication/schedule.js'
import { localIntake, localReminders } from '@domains/nutrition/lib/medication/local-routine.js'

const DEFAULT_FILTERS = {
  workout: true,
  gym: true,
  calorie: true,
  water: true,
  weight: true,
  medication: true,
  health: true,
  announcements: true,
  remarketing: true,
}

export function useNotificationsState(nav) {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const todayIso = todayISO()
  const todayRoutines = useMemo(() => effectiveRoutines(S, todayIso), [S, todayIso])
  const todayName = useMemo(() => todayRoutines.map(r => trRoutineName(r.name)).join(' + '), [todayRoutines])
  const doneToday = useMemo(() => (S?.workouts || []).find(w => w?.d === todayIso), [S?.workouts, todayIso])

  const onToday = () => {
    if (S?.active) nav('/workout')
    else if (doneToday) nav('/workout/detail/' + (doneToday.id || doneToday.start || doneToday.d), { state: { workout: doneToday } })
    else if (todayRoutines.length) beginWorkout(effectiveRoutineIds(S, todayISO()))
    else dayOverrideSheet(todayISO())
  }

  const [activeTab, setActiveTab] = useState('all')
  const [dismissedSmartIds, setDismissedSmartIds] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('biopod_dismissed_smart_events') || '[]') } catch { return [] }
  })
  const [dismissedAnnounceIds, setDismissedAnnounceIds] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('biopod_dismissed_announcements') || '[]') } catch { return [] }
  })
  const [changelogDismissed, setChangelogDismissed] = useState(() => {
    try { return Boolean(sessionStorage.getItem('biopod_dismissed_changelog')) } catch { return false }
  })
  const [changelogExpanded, setChangelogExpanded] = useState(false)
  const [changelog, setChangelog] = useState(DEFAULT_CHANGELOG)
  const [announcements, setAnnouncements] = useState([])
  const [rules, setRules] = useState([])
  const [solarProgram, setSolarProgram] = useState(null)
  const [todayMeds, setTodayMeds] = useState({ items: [], takenIds: new Set() })
  const [loading, setLoading] = useState(true)

  const [filters, setFilters] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('biopod_notification_filters') || '{}')
      return Object.fromEntries(Object.keys(DEFAULT_FILTERS).map(k => [k, saved[k] !== false]))
    } catch {
      return { ...DEFAULT_FILTERS }
    }
  })

  const handleFiltersChange = next => {
    setFilters(next)
    try { localStorage.setItem('biopod_notification_filters', JSON.stringify(next)) } catch {}
    update?.(s => { s.notificationFilters = next })
  }

  useEffect(() => {
    let alive = true
    Promise.allSettled([
      api('/api/announcements'),
      api('/api/remarketing/rules'),
      api('/api/changelog'),
      fetchCheckins(),
      user?.id ? api('/api/medications/reminders?date=' + encodeURIComponent(todayIso)) : Promise.resolve(null),
    ]).then(([annRes, rulesRes, chgRes, chkRes, medRes]) => {
      if (!alive) return
      if (annRes.status === 'fulfilled' && Array.isArray(annRes.value?.announcements)) setAnnouncements(annRes.value.announcements)
      if (rulesRes.status === 'fulfilled' && Array.isArray(rulesRes.value?.rules)) setRules(rulesRes.value.rules)
      if (chgRes.status === 'fulfilled' && chgRes.value?.latest) setChangelog(chgRes.value.latest)
      if (chkRes.status === 'fulfilled' && chkRes.value?.ok && chkRes.value?.solarProgram) setSolarProgram(chkRes.value.solarProgram)
      if (user?.id && medRes?.status === 'fulfilled' && Array.isArray(medRes.value?.items)) {
        const scheduled = medRes.value.items.filter(r => r && r.active !== false && r.kind !== 'supplement' && scheduledOn(r, todayIso))
        setTodayMeds({ items: scheduled, takenIds: new Set((medRes.value.taken || []).map(x => x.id)) })
      } else if (!user?.id) {
        const scheduled = localReminders().filter(r => r && r.active !== false && r.kind !== 'supplement' && scheduledOn(r, todayIso))
        setTodayMeds({ items: scheduled, takenIds: new Set(localIntake(todayIso).map(x => x.id)) })
      }
      setLoading(false)
    })
    return () => { alive = false }
  }, [])

  const rawSmartEvents = useMemo(() => {
    try {
      const events = detectTodayEvents({
        S, today: todayIso, currentHour: new Date().getHours(),
        todayRoutines, doneToday, todayName, rules,
      })
      const solarNotice = solarCoachNotice(solarProgram, { active: isAddonActive(S, 'solar_lotion'), isFa })
      const nowMin = new Date().getHours() * 60 + new Date().getMinutes()
      const medEvents = todayMeds.items
        .filter(m => !todayMeds.takenIds.has(m.id))
        .map(m => {
          const slots = reminderTimes(m)
          const nextDue = slots.find(s => nowMin >= Number(s.slice(0, 2)) * 60 + Number(s.slice(3))) || null
          const displayTime = nextDue || slots[0] || m.time || null
          const isDue = Boolean(nextDue)
          return {
            id: `med_due_${m.id}_${todayIso}`,
            category: 'medication',
            priority: isDue ? 1 : 3,
            tone: isDue ? 'red' : 'purple',
            title: isFa ? `یادآور دارو: ${m.name}` : `Medication: ${m.name}`,
            desc: displayTime
              ? (isFa
                ? (isDue ? `نوبت ساعت ${toPersianDigits(displayTime)} رسیده است؛ پس از مصرف آن را ثبت کنید.` : `نوبت بعدی شما ساعت ${toPersianDigits(displayTime)} تنظیم شده است.`)
                : (isDue ? `Dose scheduled for ${displayTime} is due.` : `Scheduled for ${displayTime}.`))
              : (isFa ? 'نوبت مصرف امروز هنوز ثبت نشده است.' : 'Today’s dose has not been logged yet.'),
            meta: slots.length > 1
              ? slots.map(s => (isFa ? toPersianDigits(s) : s)).join(isFa ? '، ' : ', ')
              : (displayTime ? (isFa ? toPersianDigits(displayTime) : displayTime) : undefined),
            actionLabel: isFa ? 'ثبت مصرف دارو' : 'Log medication',
            route: '/nutrition?section=medications',
          }
        })
      return [...medEvents, ...(solarNotice ? [solarNotice] : []), ...events]
    } catch {
      return []
    }
  }, [S, todayIso, todayRoutines, doneToday, todayName, rules, solarProgram, todayMeds, isFa])

  const activeSmartEvents = useMemo(
    () => rawSmartEvents.filter(e => !dismissedSmartIds.includes(e.id) && filters[e.category || 'workout'] !== false),
    [rawSmartEvents, dismissedSmartIds, filters],
  )
  const activeAnnouncements = useMemo(
    () => (filters.announcements === false ? [] : announcements.filter(a => !dismissedAnnounceIds.includes(a.id || a.createdAt))),
    [announcements, dismissedAnnounceIds, filters.announcements],
  )
  const showChangelog = !changelogDismissed && filters.announcements !== false && Boolean(changelog)

  const urgentSmartEvents = useMemo(() => activeSmartEvents.filter(e => e.tone === 'red' || e.priority <= 2), [activeSmartEvents])
  const urgentAnnouncements = useMemo(() => activeAnnouncements.filter(a => a.priority === 'urgent' || a.priority === 'high'), [activeAnnouncements])
  const generalSmartEvents = useMemo(() => activeSmartEvents.filter(e => e.tone !== 'red' && e.priority > 2), [activeSmartEvents])
  const generalAnnouncements = useMemo(() => activeAnnouncements.filter(a => a.priority !== 'urgent' && a.priority !== 'high'), [activeAnnouncements])

  const urgentCount = urgentSmartEvents.length + urgentAnnouncements.length
  const remindersCount = generalSmartEvents.length
  const updatesCount = generalAnnouncements.length + (showChangelog ? 1 : 0)
  const totalCount = urgentCount + remindersCount + updatesCount

  const handleDismissSmartEvent = (e, id) => {
    e?.stopPropagation?.()
    const next = [...dismissedSmartIds, id]
    setDismissedSmartIds(next)
    try { sessionStorage.setItem('biopod_dismissed_smart_events', JSON.stringify(next)) } catch {}
  }

  const handleDismissAnnouncement = (e, id) => {
    e?.stopPropagation?.()
    const next = [...dismissedAnnounceIds, id]
    setDismissedAnnounceIds(next)
    try { sessionStorage.setItem('biopod_dismissed_announcements', JSON.stringify(next)) } catch {}
  }

  const handleDismissChangelog = e => {
    e?.stopPropagation?.()
    setChangelogDismissed(true)
    try { sessionStorage.setItem('biopod_dismissed_changelog', changelog?.version || '1') } catch {}
  }

  const handleClearAll = () => {
    const nextSmart = [...new Set([...dismissedSmartIds, ...activeSmartEvents.map(e => e.id)])]
    const nextAnn = [...new Set([...dismissedAnnounceIds, ...activeAnnouncements.map(a => a.id || a.createdAt)])]
    setDismissedSmartIds(nextSmart)
    setDismissedAnnounceIds(nextAnn)
    if (showChangelog) setChangelogDismissed(true)
    try {
      sessionStorage.setItem('biopod_dismissed_smart_events', JSON.stringify(nextSmart))
      sessionStorage.setItem('biopod_dismissed_announcements', JSON.stringify(nextAnn))
      if (showChangelog) sessionStorage.setItem('biopod_dismissed_changelog', changelog?.version || '1')
    } catch {}
    toast?.(isFa ? 'همه اعلان‌ها پاک شدند' : 'All notifications cleared')
  }

  const handleSmartAction = ev => {
    if (ev.discountCode) {
      try {
        navigator.clipboard.writeText(ev.discountCode)
        toast?.(isFa ? `کد تخفیف ${ev.discountCode} کپی شد!` : `Code ${ev.discountCode} copied!`)
      } catch {}
    }
    if (ev.actionType === 'workout') { onToday(); return }
    if (ev.actionType === 'weight') { bwSheet?.(); return }
    if (ev.actionType === 'water') { nav('/hydration'); return }
    if (ev.actionType === 'calories') { nav('/calories'); return }
    if (ev.actionUrl || ev.route) nav(ev.actionUrl || ev.route)
  }

  return {
    isFa, S, update, toast, openSheet,
    activeTab, setActiveTab, loading, filters, handleFiltersChange,
    changelog, changelogExpanded, setChangelogExpanded, showChangelog,
    urgentSmartEvents, urgentAnnouncements, generalSmartEvents, generalAnnouncements,
    urgentCount, remindersCount, updatesCount, totalCount,
    handleDismissSmartEvent, handleDismissAnnouncement, handleDismissChangelog,
    handleClearAll, handleSmartAction,
  }
}
