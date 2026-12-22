import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO, trRoutineName } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { effectiveRoutines, effectiveRoutineIds } from '@domains/workout/lib/history/history.js'
import { dayOverrideSheet, beginWorkout, bwSheet } from '@app/sheets.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { detectTodayEvents } from '@domains/today/index.js'
import { fetchCheckins } from '@domains/today/lib/checkin-api.js'
import { isAddonActive } from '@domains/addons/index.js'
import { solarCoachNotice } from '@domains/solar/index.js'
import { DEFAULT_CHANGELOG } from '@shared/ui/ChangelogModal.jsx'
import { reminderTimes, scheduledOn } from '@domains/nutrition/lib/medication/schedule.js'
import { localIntake, localReminders } from '@domains/nutrition/lib/medication/local-routine.js'
import NotificationSettingsSheet, { NOTIFICATION_CATEGORIES } from './components/NotificationSettingsSheet.jsx'
import NotificationChangelogCard from './NotificationChangelogCard.jsx'

const TONE_MAP = {
  red: {
    iconBg: 'bg-rose-500/12',
    cta: 'bg-rose-500/12 text-rose-600 hover:bg-rose-500/18 dark:text-rose-400',
    dot: 'bg-rose-500',
  },
  amber: {
    iconBg: 'bg-amber-500/12',
    cta: 'bg-amber-500/12 text-amber-700 hover:bg-amber-500/18 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  purple: {
    iconBg: 'bg-indigo-500/12',
    cta: 'bg-indigo-500/12 text-indigo-600 hover:bg-indigo-500/18 dark:text-indigo-400',
    dot: 'bg-indigo-500',
  },
  blue: {
    iconBg: 'bg-blue-500/12',
    cta: 'bg-blue-500/12 text-blue-600 hover:bg-blue-500/18 dark:text-blue-400',
    dot: 'bg-blue-500',
  },
  cyan: {
    iconBg: 'bg-sky-500/12',
    cta: 'bg-sky-500/12 text-sky-700 hover:bg-sky-500/18 dark:text-sky-300',
    dot: 'bg-sky-500',
  },
  green: {
    iconBg: 'bg-emerald-500/12',
    cta: 'bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/18 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
}

const CATEGORY_ARTWORK = Object.fromEntries(NOTIFICATION_CATEGORIES.map(({ key, icon }) => [key, icon]))

function NotificationRow({
  tone = 'blue',
  icon = 'bell',
  categoryLabel,
  title,
  desc,
  meta,
  actionLabel,
  onAction,
  onDismiss,
  urgent = false,
  isFa,
}) {
  const styles = TONE_MAP[tone] || TONE_MAP.blue

  return (
    <article className="px-4 py-3.5 transition-colors hover:bg-[var(--surface-2)]/40">
      {/* Header Row: Icon + Title/Meta + Dismiss */}
      <div className="flex items-center gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${styles.iconBg}`}
        >
          <IllustratedIcon name={icon} size={28} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 min-w-0">
            {urgent && (
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${styles.dot}`} aria-hidden="true" />
            )}
            <h3 className="m-0 truncate text-[13.5px] font-extrabold text-[var(--label-1)]">
              {title}
            </h3>
          </div>
          {(categoryLabel || meta) && (
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--label-3)]">
              {categoryLabel && <span>{categoryLabel}</span>}
              {categoryLabel && meta && <span aria-hidden="true">·</span>}
              {meta && <span className="tabular-nums">{meta}</span>}
            </div>
          )}
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-0 bg-transparent text-[var(--label-3)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--label-1)] cursor-pointer"
            aria-label={t('Dismiss')}
          >
            <Icon name="xmark" size={14} />
          </button>
        )}
      </div>

      {/* Body: Full width, natural reading rhythm */}
      {desc && (
        <p className="m-0 mt-2.5 text-[12.5px] leading-relaxed text-[var(--label-2)] whitespace-pre-line">
          {desc}
        </p>
      )}

      {/* Action: Start-aligned soft pill right below content */}
      {actionLabel && onAction && (
        <div className="mt-2.5">
          <button
            type="button"
            onClick={onAction}
            className={`inline-flex items-center gap-1 rounded-xl border-0 px-3 py-1.5 text-[12px] font-bold transition-all active:scale-95 cursor-pointer ${styles.cta}`}
          >
            <span>{actionLabel}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
          </button>
        </div>
      )}
    </article>
  )
}

export default function NotificationsView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const todayIso = todayISO()
  const todayRoutines = useMemo(() => effectiveRoutines(S, todayIso), [S, todayIso])
  const todayName = useMemo(() => {
    return todayRoutines.map(r => trRoutineName(r.name)).join(' + ')
  }, [todayRoutines])
  const doneToday = useMemo(() => {
    return (S?.workouts || []).find(w => w?.d === todayIso)
  }, [S?.workouts, todayIso])

  const onToday = () => {
    if (S?.active) nav('/workout')
    else if (doneToday) nav('/workout/detail/' + (doneToday.id || doneToday.start || doneToday.d), { state: { workout: doneToday } })
    else if (todayRoutines.length) beginWorkout(effectiveRoutineIds(S, todayISO()))
    else dayOverrideSheet(todayISO())
  }

  const [activeTab, setActiveTab] = useState('all')

  const [dismissedSmartIds, setDismissedSmartIds] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('biopod_dismissed_smart_events') || '[]')
    } catch {
      return []
    }
  })

  const [dismissedAnnounceIds, setDismissedAnnounceIds] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('biopod_dismissed_announcements') || '[]')
    } catch {
      return []
    }
  })

  const [changelogDismissed, setChangelogDismissed] = useState(() => {
    try {
      return Boolean(sessionStorage.getItem('biopod_dismissed_changelog'))
    } catch {
      return false
    }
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
      return {
        workout: saved.workout !== false,
        gym: saved.gym !== false,
        calorie: saved.calorie !== false,
        water: saved.water !== false,
        weight: saved.weight !== false,
        medication: saved.medication !== false,
        health: saved.health !== false,
        announcements: saved.announcements !== false,
        remarketing: saved.remarketing !== false,
      }
    } catch {
      return {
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
    }
  })

  const handleFiltersChange = next => {
    setFilters(next)
    try {
      localStorage.setItem('biopod_notification_filters', JSON.stringify(next))
    } catch {}
    update?.(s => {
      s.notificationFilters = next
    })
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
      if (annRes.status === 'fulfilled' && Array.isArray(annRes.value?.announcements)) {
        setAnnouncements(annRes.value.announcements)
      }
      if (rulesRes.status === 'fulfilled' && Array.isArray(rulesRes.value?.rules)) {
        setRules(rulesRes.value.rules)
      }
      if (chgRes.status === 'fulfilled' && chgRes.value?.latest) {
        setChangelog(chgRes.value.latest)
      }
      if (chkRes.status === 'fulfilled' && chkRes.value?.ok && chkRes.value?.solarProgram) {
        setSolarProgram(chkRes.value.solarProgram)
      }
      if (user?.id && medRes?.status === 'fulfilled' && Array.isArray(medRes.value?.items)) {
        const scheduled = medRes.value.items.filter(r => r && r.active !== false && r.kind !== 'supplement' && scheduledOn(r, todayIso))
        const takenIds = new Set((medRes.value.taken || []).map(t => t.id))
        setTodayMeds({ items: scheduled, takenIds })
      } else if (!user?.id) {
        const scheduled = localReminders().filter(r => r && r.active !== false && r.kind !== 'supplement' && scheduledOn(r, todayIso))
        const takenIds = new Set(localIntake(todayIso).map(t => t.id))
        setTodayMeds({ items: scheduled, takenIds })
      }
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [])

  const rawSmartEvents = useMemo(() => {
    try {
      const events = detectTodayEvents({
        S,
        today: todayIso,
        currentHour: new Date().getHours(),
        todayRoutines,
        doneToday,
        todayName,
        rules,
      })
      const solarNotice = solarCoachNotice(solarProgram, {
        active: isAddonActive(S, 'solar_lotion'),
        isFa,
      })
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

  const activeSmartEvents = useMemo(() => {
    return rawSmartEvents.filter(e => {
      if (dismissedSmartIds.includes(e.id)) return false
      const cat = e.category || 'workout'
      if (filters[cat] === false) return false
      return true
    })
  }, [rawSmartEvents, dismissedSmartIds, filters])

  const activeAnnouncements = useMemo(() => {
    if (filters.announcements === false) return []
    return announcements.filter(a => !dismissedAnnounceIds.includes(a.id || a.createdAt))
  }, [announcements, dismissedAnnounceIds, filters.announcements])

  const showChangelog = !changelogDismissed && filters.announcements !== false && Boolean(changelog)

  const urgentSmartEvents = useMemo(
    () => activeSmartEvents.filter(e => e.tone === 'red' || e.priority <= 2),
    [activeSmartEvents],
  )
  const urgentAnnouncements = useMemo(
    () => activeAnnouncements.filter(a => a.priority === 'urgent' || a.priority === 'high'),
    [activeAnnouncements],
  )
  const generalSmartEvents = useMemo(
    () => activeSmartEvents.filter(e => e.tone !== 'red' && e.priority > 2),
    [activeSmartEvents],
  )
  const generalAnnouncements = useMemo(
    () => activeAnnouncements.filter(a => a.priority !== 'urgent' && a.priority !== 'high'),
    [activeAnnouncements],
  )

  const urgentCount = urgentSmartEvents.length + urgentAnnouncements.length
  const remindersCount = generalSmartEvents.length
  const updatesCount = generalAnnouncements.length + (showChangelog ? 1 : 0)
  const totalCount = urgentCount + remindersCount + updatesCount

  const handleDismissSmartEvent = (e, id) => {
    e?.stopPropagation?.()
    const next = [...dismissedSmartIds, id]
    setDismissedSmartIds(next)
    try {
      sessionStorage.setItem('biopod_dismissed_smart_events', JSON.stringify(next))
    } catch {}
  }

  const handleDismissAnnouncement = (e, id) => {
    e?.stopPropagation?.()
    const next = [...dismissedAnnounceIds, id]
    setDismissedAnnounceIds(next)
    try {
      sessionStorage.setItem('biopod_dismissed_announcements', JSON.stringify(next))
    } catch {}
  }

  const handleDismissChangelog = e => {
    e?.stopPropagation?.()
    setChangelogDismissed(true)
    try {
      sessionStorage.setItem('biopod_dismissed_changelog', changelog?.version || '1')
    } catch {}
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

  const openNotificationSettings = () => {
    openSheet?.(close => (
      <NotificationSettingsSheet
        initialFilters={filters}
        onFiltersChange={handleFiltersChange}
        onClose={close}
        isFa={isFa}
        nav={nav}
        S={S}
        update={update}
        toast={toast}
      />
    ))
  }

  const formatDate = value => {
    if (!value) return ''
    try {
      return isFa
        ? toPersianDigits(new Date(value).toLocaleDateString('fa-IR'))
        : new Date(value).toLocaleDateString()
    } catch {
      return ''
    }
  }

  const categoryLabels = {
    workout: t("Workout"),
    remarketing: t("Special Offer"),
    weight: t("Weight Tracking"),
    calorie: t("Nutrition"),
    gym: t("Gym Membership"),
    health: t("Recovery"),
  }

  const num = v => (isFa ? toPersianDigits(v) : String(v))

  const tabs = [
    { id: 'all', label: isFa ? 'همه' : 'All', count: totalCount },
    ...(urgentCount > 0 ? [{ id: 'urgent', label: isFa ? 'فوری' : 'Urgent', count: urgentCount }] : []),
    ...(remindersCount > 0 ? [{ id: 'reminders', label: isFa ? 'یادآورها' : 'Reminders', count: remindersCount }] : []),
    ...(updatesCount > 0 ? [{ id: 'updates', label: isFa ? 'بروزرسانی' : 'Updates', count: updatesCount }] : []),
  ]

  const effectiveTab = tabs.some(tab => tab.id === activeTab) ? activeTab : 'all'
  const showUrgentBlock = urgentCount > 0 && (effectiveTab === 'all' || effectiveTab === 'urgent')
  const showRemindersBlock = remindersCount > 0 && (effectiveTab === 'all' || effectiveTab === 'reminders')
  const showUpdatesBlock = updatesCount > 0 && (effectiveTab === 'all' || effectiveTab === 'updates')

  return (
    <div className="narrow pb-14">
      <PageHeader
        title={t('Notifications')}
        icon="bell"
        iconColor="amber"
        showBack
        backTo="/home"
        actions={
          <button
            type="button"
            onClick={openNotificationSettings}
            className="iconbtn text-[var(--label-2)] hover:text-[var(--label-1)]"
            aria-label={t("Notification filters")}
            title={t("Notification filters")}
          >
            <Icon name="sliders" size={17} />
          </button>
        }
      />

      {/* Filter Bar & Clear All */}
      {!loading && totalCount > 0 && (
        <div className="mb-4 flex items-center justify-between gap-2">
          <div
            className="no-scrollbar flex min-w-0 items-center gap-1.5 overflow-x-auto py-0.5"
            role="tablist"
            aria-label={isFa ? 'فیلتر اعلان‌ها' : 'Notification tabs'}
          >
            {tabs.map(tab => {
              const isActive = effectiveTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[var(--label-1)] bg-[var(--label-1)] text-[var(--surface)]'
                      : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label-1)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`text-[10.5px] font-bold tabular-nums ${isActive ? 'opacity-75' : 'text-[var(--label-3)]'}`}>
                    {num(tab.count)}
                  </span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={handleClearAll}
            className="shrink-0 rounded-xl border-0 bg-transparent px-2 py-1 text-[11.5px] font-bold text-[var(--label-3)] transition-colors hover:text-[var(--label-1)] cursor-pointer"
          >
            {isFa ? 'پاک کردن' : 'Clear'}
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="overflow-hidden rounded-[22px] border border-[var(--sep)] bg-[var(--surface)] divide-y divide-[var(--sep)]" aria-busy="true">
          {[0, 1, 2].map(i => (
            <div key={i} className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 animate-pulse rounded-xl bg-[var(--surface-2)]" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-1/3 animate-pulse rounded-md bg-[var(--surface-2)]" />
                  <div className="h-2.5 w-1/4 animate-pulse rounded-md bg-[var(--surface-2)]" />
                </div>
              </div>
              <div className="mt-3 h-3 w-5/6 animate-pulse rounded-md bg-[var(--surface-2)]" />
            </div>
          ))}
        </div>
      )}

      {/* Grouped Inbox Sections */}
      {!loading && totalCount > 0 && (
        <div className="space-y-5">
          {/* Urgent Group */}
          {showUrgentBlock && (
            <section>
              {effectiveTab === 'all' && (
                <h2 className="m-0 mb-2 px-1 text-[12px] font-extrabold text-rose-600 dark:text-rose-400">
                  {isFa ? 'فوری' : 'Urgent'}
                </h2>
              )}
              <div className="overflow-hidden rounded-[22px] border border-rose-500/20 bg-[var(--surface)] divide-y divide-[var(--sep)]">
                {urgentAnnouncements.map(item => (
                  <NotificationRow
                    key={item.id || item.createdAt}
                    tone="red"
                    icon="warning"
                    urgent
                    categoryLabel={t("Urgent")}
                    title={item.title}
                    desc={item.content || item.body || item.text}
                    meta={formatDate(item.createdAt)}
                    onDismiss={e => handleDismissAnnouncement(e, item.id || item.createdAt)}
                    isFa={isFa}
                  />
                ))}

                {urgentSmartEvents.map(event => (
                  <NotificationRow
                    key={event.id}
                    tone={event.tone || 'red'}
                    icon={CATEGORY_ARTWORK[event.category] || event.icon || 'warning'}
                    urgent
                    categoryLabel={categoryLabels[event.category] || t("Urgent Alert")}
                    title={isFa ? (event.titleFa || event.title) : (event.titleEn || event.title)}
                    desc={isFa ? (event.descFa || event.desc || event.message) : (event.descEn || event.desc || event.message)}
                    actionLabel={isFa ? (event.actionLabelFa || event.actionLabel) : (event.actionLabelEn || event.actionLabel)}
                    onAction={() => handleSmartAction(event)}
                    onDismiss={e => handleDismissSmartEvent(e, event.id)}
                    isFa={isFa}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Reminders Group */}
          {showRemindersBlock && (
            <section>
              {effectiveTab === 'all' && (
                <h2 className="m-0 mb-2 px-1 text-[12px] font-extrabold text-[var(--label-3)]">
                  {isFa ? 'یادآورها' : 'Reminders'}
                </h2>
              )}
              <div className="overflow-hidden rounded-[22px] border border-[var(--sep)] bg-[var(--surface)] divide-y divide-[var(--sep)]">
                {generalSmartEvents.map(event => (
                  <NotificationRow
                    key={event.id}
                    tone={event.tone || 'blue'}
                    icon={CATEGORY_ARTWORK[event.category] || event.icon || 'bell'}
                    categoryLabel={categoryLabels[event.category] || t("Smart Event")}
                    title={isFa ? (event.titleFa || event.title) : (event.titleEn || event.title)}
                    desc={isFa ? (event.descFa || event.desc || event.message) : (event.descEn || event.desc || event.message)}
                    actionLabel={isFa ? (event.actionLabelFa || event.actionLabel) : (event.actionLabelEn || event.actionLabel)}
                    onAction={() => handleSmartAction(event)}
                    onDismiss={e => handleDismissSmartEvent(e, event.id)}
                    isFa={isFa}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Updates & Notices Group */}
          {showUpdatesBlock && (
            <section>
              {effectiveTab === 'all' && (
                <h2 className="m-0 mb-2 px-1 text-[12px] font-extrabold text-[var(--label-3)]">
                  {isFa ? 'بروزرسانی‌ها و اطلاعیه‌ها' : 'Updates & Notices'}
                </h2>
              )}
              <div className="overflow-hidden rounded-[22px] border border-[var(--sep)] bg-[var(--surface)] divide-y divide-[var(--sep)]">
                {showChangelog && (
                  <NotificationChangelogCard
                    changelog={changelog}
                    changelogExpanded={changelogExpanded}
                    setChangelogExpanded={setChangelogExpanded}
                    onDismiss={handleDismissChangelog}
                  />
                )}

                {generalAnnouncements.map(item => (
                  <NotificationRow
                    key={item.id || item.createdAt}
                    tone="blue"
                    icon="announcement"
                    categoryLabel={t("Notice")}
                    title={item.title}
                    desc={item.content || item.body || item.text}
                    meta={formatDate(item.createdAt)}
                    onDismiss={e => handleDismissAnnouncement(e, item.id || item.createdAt)}
                    isFa={isFa}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Single Calm Empty State */}
      {!loading && totalCount === 0 && (
        <div className="my-6 flex flex-col items-center justify-center rounded-[24px] border border-dashed border-[var(--sep)] bg-[var(--surface)] px-6 py-14 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-2)]">
            <IllustratedIcon name="checkCircle" size={34} />
          </div>
          <h3 className="m-0 mb-1 text-[15px] font-extrabold text-[var(--label-1)]">
            {isFa ? 'همه‌چیز مرتب است' : t("No notifications")}
          </h3>
          <p className="m-0 max-w-xs text-[12.5px] leading-relaxed text-[var(--label-3)]">
            {isFa
              ? 'اعلان، یادآور تمرین یا هشدار جدیدی ندارید.'
              : 'You have no new alerts, reminders, or updates right now.'}
          </p>
        </div>
      )}

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={openNotificationSettings}
          className="inline-flex items-center gap-1.5 border-0 bg-transparent px-3 py-1.5 text-[12px] font-semibold text-[var(--label-3)] transition-colors hover:text-[var(--label-1)] cursor-pointer"
        >
          <Icon name="sliders" size={13} />
          <span>{t("Notification settings & filters")}</span>
        </button>
      </div>
    </div>
  )
}
