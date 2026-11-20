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
import { detectTodayEvents } from '@domains/today/index.js'
import { fetchCheckins } from '@domains/today/lib/checkin-api.js'
import { isAddonActive } from '@domains/addons/index.js'
import { solarCoachNotice } from '@domains/solar/index.js'
import { DEFAULT_CHANGELOG } from '@shared/ui/ChangelogModal.jsx'
import NotificationSettingsSheet from './components/NotificationSettingsSheet.jsx'

const TONE_STYLES = {
  red: {
    bg: 'color-mix(in srgb, var(--red) 10%, var(--surface))',
    border: 'color-mix(in srgb, var(--red) 30%, var(--sep))',
    accent: 'var(--red)',
    iconBg: 'color-mix(in srgb, var(--red) 20%, transparent)',
    btnBg: 'var(--red)',
  },
  amber: {
    bg: 'color-mix(in srgb, var(--amber, #f59e0b) 10%, var(--surface))',
    border: 'color-mix(in srgb, var(--amber, #f59e0b) 30%, var(--sep))',
    accent: 'var(--amber, #f59e0b)',
    iconBg: 'color-mix(in srgb, var(--amber, #f59e0b) 20%, transparent)',
    btnBg: 'var(--amber, #f59e0b)',
  },
  purple: {
    bg: 'color-mix(in srgb, #8b5cf6 10%, var(--surface))',
    border: 'color-mix(in srgb, #8b5cf6 30%, var(--sep))',
    accent: '#8b5cf6',
    iconBg: 'color-mix(in srgb, #8b5cf6 20%, transparent)',
    btnBg: '#8b5cf6',
  },
  blue: {
    bg: 'color-mix(in srgb, var(--blue, #0284c7) 10%, var(--surface))',
    border: 'color-mix(in srgb, var(--blue, #0284c7) 30%, var(--sep))',
    accent: 'var(--blue, #0284c7)',
    iconBg: 'color-mix(in srgb, var(--blue, #0284c7) 20%, transparent)',
    btnBg: 'var(--blue, #0284c7)',
  },
  cyan: {
    bg: 'color-mix(in srgb, var(--teal, #06B6D4) 10%, var(--surface))',
    border: 'color-mix(in srgb, var(--teal, #06B6D4) 30%, var(--sep))',
    accent: 'var(--teal, #06B6D4)',
    iconBg: 'color-mix(in srgb, var(--teal, #06B6D4) 20%, transparent)',
    btnBg: 'var(--teal, #06B6D4)',
  },
  green: {
    bg: 'color-mix(in srgb, var(--green, #10b981) 10%, var(--surface))',
    border: 'color-mix(in srgb, var(--green, #10b981) 30%, var(--sep))',
    accent: 'var(--green, #10b981)',
    iconBg: 'color-mix(in srgb, var(--green, #10b981) 20%, transparent)',
    btnBg: 'var(--green, #10b981)',
  },
}

export default function NotificationsView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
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

  // Dismissed IDs in session storage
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
  const [loading, setLoading] = useState(true)

  // Notification Category Filters (workout, gym, calorie, water, weight, health, announcements, remarketing)
  const [filters, setFilters] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('biopod_notification_filters') || '{}')
      return {
        workout: saved.workout !== false,
        gym: saved.gym !== false,
        calorie: saved.calorie !== false,
        water: saved.water !== false,
        weight: saved.weight !== false,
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

  // Load announcements, rules & changelog from backend
  useEffect(() => {
    let alive = true
    Promise.allSettled([
      api('/api/announcements'),
      api('/api/remarketing/rules'),
      api('/api/changelog'),
      fetchCheckins(),
    ]).then(([annRes, rulesRes, chgRes, chkRes]) => {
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
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [])

  // Detect real-time smart events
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
      return solarNotice ? [solarNotice, ...events] : events
    } catch {
      return []
    }
  }, [S, todayIso, todayRoutines, doneToday, todayName, rules, solarProgram, isFa])

  // Filter out dismissed AND category-disabled smart events
  const activeSmartEvents = useMemo(() => {
    return rawSmartEvents.filter(e => {
      if (dismissedSmartIds.includes(e.id)) return false
      const cat = e.category || 'workout'
      if (filters[cat] === false) return false
      return true
    })
  }, [rawSmartEvents, dismissedSmartIds, filters])

  // Filter out dismissed AND disabled announcements
  const activeAnnouncements = useMemo(() => {
    if (filters.announcements === false) return []
    return announcements.filter(a => !dismissedAnnounceIds.includes(a.id || a.createdAt))
  }, [announcements, dismissedAnnounceIds, filters.announcements])

  const showChangelog = !changelogDismissed && filters.announcements !== false

  // CATEGORY 1: Urgent & Special (فوری و اختصاصی / چنج‌لاگ ادمین)
  const urgentSmartEvents = useMemo(() => {
    return activeSmartEvents.filter(e => e.tone === 'red' || e.priority <= 2)
  }, [activeSmartEvents])

  const urgentAnnouncements = useMemo(() => {
    return activeAnnouncements.filter(a => a.priority === 'urgent' || a.priority === 'high')
  }, [activeAnnouncements])

  // CATEGORY 2: General & Daily Notifications (لیست عمومی)
  const generalSmartEvents = useMemo(() => {
    return activeSmartEvents.filter(e => e.tone !== 'red' && e.priority > 2)
  }, [activeSmartEvents])

  const generalAnnouncements = useMemo(() => {
    return activeAnnouncements.filter(a => a.priority !== 'urgent' && a.priority !== 'high')
  }, [activeAnnouncements])

  // Handlers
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

  const handleSmartAction = ev => {
    if (ev.discountCode) {
      try {
        navigator.clipboard.writeText(ev.discountCode)
        toast?.(isFa ? `کد تخفیف ${ev.discountCode} کپی شد!` : `Code ${ev.discountCode} copied!`)
      } catch {}
    }
    if (ev.actionType === 'workout') {
      onToday()
      return
    }
    if (ev.actionType === 'weight') {
      bwSheet?.()
      return
    }
    if (ev.actionType === 'water') {
      nav('/hydration')
      return
    }
    if (ev.actionType === 'calories') {
      nav('/calories')
      return
    }
    if (ev.actionUrl || ev.route) {
      nav(ev.actionUrl || ev.route)
    }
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

  const categoryLabels = {
    workout: isFa ? 'یادآور تمرین' : 'Workout',
    remarketing: isFa ? 'پیشنهاد ویژه' : 'Special Offer',
    weight: isFa ? 'ثبت وزن' : 'Weight Tracking',
    calorie: isFa ? 'کالری و انرژی' : 'Nutrition',
    gym: isFa ? 'اشتراک باشگاه' : 'Gym Membership',
    health: isFa ? 'سلامت و ریکاوری' : 'Recovery',
  }

  const hasUrgentSection = urgentSmartEvents.length > 0 || urgentAnnouncements.length > 0 || (showChangelog && Boolean(changelog))
  const hasGeneralSection = generalSmartEvents.length > 0 || generalAnnouncements.length > 0
  const hasAnyItems = hasUrgentSection || hasGeneralSection

  return (
    <div className="narrow pb-12">
      <PageHeader
        title={t('Notifications')}
        sub={isFa ? 'مرکز اعلانات، پیام‌ها و هشدارهای سیستم' : 'Alerts, announcements & notifications'}
        icon="bell"
        iconColor="amber"
        showBack={true}
        backTo="/home"
        actions={
          <button
            type="button"
            onClick={openNotificationSettings}
            className="iconbtn text-[var(--label-2)] hover:text-[var(--label)] relative"
            aria-label={isFa ? 'فیلترها و تنظیمات اعلان‌ها' : 'Notification filters'}
            title={isFa ? 'فیلترها و تنظیمات اعلان‌ها' : 'Notification filters'}
          >
            <Icon name="sliders" size={17} />
          </button>
        }
      />

      {/* 1. TOP SECTION: فوری و اختصاصی / چنج‌لاگ ادمین */}
      {hasUrgentSection && (
        <section className="mb-6">
          <div className="mb-3 flex items-center gap-2 px-1">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-red-500/10 text-red-500">
              <Icon name="bolt" size={14} />
            </span>
            <h2 className="text-[14.5px] font-extrabold text-[var(--label)]">
              {isFa ? 'فوری، اختصاصی و بروزرسانی‌ها' : 'Urgent & System Updates'}
            </h2>
          </div>

          <div className="space-y-3">
            {/* Urgent Admin Announcements */}
            {urgentAnnouncements.map(item => (
              <div
                key={item.id || item.createdAt}
                className="card p-4 border border-red-500/30 bg-red-500/5 relative overflow-hidden transition-all shadow-xs"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-red-500 text-white font-bold tracking-tight">
                      {isFa ? 'فوری' : 'Urgent'}
                    </span>
                    <h3 className="font-bold text-[14.5px] text-[var(--label)] leading-snug">
                      {item.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={e => handleDismissAnnouncement(e, item.id || item.createdAt)}
                    className="text-[var(--label-3)] hover:text-[var(--label)] p-1 rounded-md transition-colors"
                    aria-label={t('Dismiss')}
                  >
                    <Icon name="xmark" size={15} />
                  </button>
                </div>
                <p className="text-[13px] text-[var(--label-2)] leading-relaxed whitespace-pre-line mb-2">
                  {item.content || item.body || item.text}
                </p>
                {item.createdAt && (
                  <p className="text-[11px] text-[var(--label-3)]">
                    {isFa
                      ? toPersianDigits(new Date(item.createdAt).toLocaleDateString('fa-IR'))
                      : new Date(item.createdAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}

            {/* Urgent Smart Events (e.g. Expired gym pass, Streak risk) */}
            {urgentSmartEvents.map(event => {
              const tone = TONE_STYLES[event.tone] || TONE_STYLES.red
              const title = isFa ? (event.titleFa || event.title) : (event.titleEn || event.title)
              const desc = isFa ? (event.descFa || event.desc || event.message) : (event.descEn || event.desc || event.message)
              const actionLabel = isFa ? (event.actionLabelFa || event.actionLabel) : (event.actionLabelEn || event.actionLabel)
              const icon = event.icon || 'bell'

              return (
                <div
                  key={event.id}
                  className="card p-4 transition-all shadow-xs"
                  style={{
                    background: tone.bg,
                    border: `1px solid ${tone.border}`,
                    borderRadius: 'var(--r-card, 16px)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center flex-none"
                        style={{ background: tone.iconBg, color: tone.accent }}
                      >
                        <Icon name={icon} size={16} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className="text-[10.5px] px-2 py-0.5 rounded-full font-bold"
                            style={{
                              background: tone.accent,
                              color: '#fff',
                            }}
                          >
                            {categoryLabels[event.category] || (isFa ? 'هشدار فوری' : 'Urgent Alert')}
                          </span>
                          <h3 className="font-bold text-[14px] text-[var(--label)] leading-snug truncate">
                            {title}
                          </h3>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={e => handleDismissSmartEvent(e, event.id)}
                      className="text-[var(--label-3)] hover:text-[var(--label)] p-1 rounded-md transition-colors flex-none"
                      aria-label={t('Dismiss')}
                    >
                      <Icon name="xmark" size={15} />
                    </button>
                  </div>
                  <p className="text-[13px] text-[var(--label-2)] leading-relaxed mb-3">
                    {desc}
                  </p>
                  {actionLabel && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleSmartAction(event)}
                        className="btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[12.5px] font-bold text-white shadow-xs active:scale-95 transition-transform cursor-pointer"
                        style={{ background: tone.btnBg }}
                      >
                        <span>{actionLabel}</span>
                        <Icon name="arrowLeft" size={13} className="rtl:rotate-180" />
                      </button>
                    </div>
                  )}
                </div>
              )
            })}

            {/* Changelog & New Update Card from Admin */}
            {showChangelog && changelog && (
              <div className="card p-4 border border-[var(--sep)] bg-[var(--surface)] relative overflow-hidden transition-all shadow-xs">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10.5px] px-2.5 py-0.5 rounded-full bg-[var(--acc)] text-white font-bold">
                      {changelog.badgeText || (isFa ? 'بروزرسانی نسخه' : 'Update')}
                    </span>
                    <span className="text-[11px] font-semibold text-[var(--label-3)] dir-ltr">
                      {changelog.version}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleDismissChangelog}
                    className="text-[var(--label-3)] hover:text-[var(--label)] p-1 rounded-md transition-colors"
                    aria-label={t('Dismiss')}
                  >
                    <Icon name="xmark" size={15} />
                  </button>
                </div>

                <h3 className="font-bold text-[14.5px] text-[var(--label)] mb-1 leading-snug">
                  {changelog.title}
                </h3>
                <p className="text-[13px] text-[var(--label-2)] leading-relaxed mb-3">
                  {changelog.summary}
                </p>

                {/* Expandable Changelog Details */}
                {changelogExpanded && Array.isArray(changelog.added) && changelog.added.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[var(--sep)] space-y-2">
                    {changelog.added.map((item, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-[var(--surface-2)] text-[12.5px]">
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span className="font-bold text-[var(--label)]">{item.title}</span>
                          {item.tag && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-[var(--surface-3)] text-[var(--label-2)]">
                              {item.tag}
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-[var(--label-2)] leading-normal">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setChangelogExpanded(x => !x)}
                    className="text-[12px] font-bold text-[var(--acc)] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>{changelogExpanded ? (isFa ? 'بستن جزئیات' : 'Close details') : (isFa ? 'مشاهده ویژگی‌های جدید' : 'View new features')}</span>
                    <Icon name={changelogExpanded ? 'chevronUp' : 'chevronDown'} size={12} />
                  </button>
                  {changelog.releaseDate && (
                    <span className="text-[11px] text-[var(--label-3)]">
                      {changelog.releaseDate}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. GENERAL NOTIFICATIONS LIST (لیست عمومیه) */}
      <section className="mb-6">
        <div className="mb-3 flex items-center gap-2 px-1">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
            <Icon name="bell" size={14} />
          </span>
          <h2 className="text-[14.5px] font-extrabold text-[var(--label)]">
            {isFa ? 'لیست اعلانات و یادآورهای عمومی' : 'General Notifications & Reminders'}
          </h2>
        </div>

        {hasGeneralSection ? (
          <div className="space-y-3">
            {/* General Smart Events */}
            {generalSmartEvents.map(event => {
              const tone = TONE_STYLES[event.tone] || TONE_STYLES.blue
              const title = isFa ? (event.titleFa || event.title) : (event.titleEn || event.title)
              const desc = isFa ? (event.descFa || event.desc || event.message) : (event.descEn || event.desc || event.message)
              const actionLabel = isFa ? (event.actionLabelFa || event.actionLabel) : (event.actionLabelEn || event.actionLabel)
              const icon = event.icon || 'bell'

              return (
                <div
                  key={event.id}
                  className="card p-4 transition-all shadow-xs"
                  style={{
                    background: tone.bg,
                    border: `1px solid ${tone.border}`,
                    borderRadius: 'var(--r-card, 16px)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center flex-none"
                        style={{ background: tone.iconBg, color: tone.accent }}
                      >
                        <Icon name={icon} size={16} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className="text-[10.5px] px-2 py-0.5 rounded-full font-bold"
                            style={{
                              background: tone.iconBg,
                              color: tone.accent,
                            }}
                          >
                            {categoryLabels[event.category] || (isFa ? 'رویداد هوشمند' : 'Smart Event')}
                          </span>
                          <h3 className="font-bold text-[14px] text-[var(--label)] leading-snug truncate">
                            {title}
                          </h3>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={e => handleDismissSmartEvent(e, event.id)}
                      className="text-[var(--label-3)] hover:text-[var(--label)] p-1 rounded-md transition-colors flex-none"
                      aria-label={t('Dismiss')}
                    >
                      <Icon name="xmark" size={15} />
                    </button>
                  </div>
                  <p className="text-[13px] text-[var(--label-2)] leading-relaxed mb-3">
                    {desc}
                  </p>
                  {actionLabel && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleSmartAction(event)}
                        className="btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-bold text-white shadow-xs active:scale-95 transition-transform cursor-pointer"
                        style={{ background: tone.btnBg }}
                      >
                        <span>{actionLabel}</span>
                        <Icon name="arrowLeft" size={12} className="rtl:rotate-180" />
                      </button>
                    </div>
                  )}
                </div>
              )
            })}

            {/* General Announcements */}
            {generalAnnouncements.map(item => (
              <div
                key={item.id || item.createdAt}
                className="card p-4 border border-[var(--sep)] bg-[var(--surface)] transition-all shadow-xs"
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] font-semibold">
                      {isFa ? 'اطلاعیه' : 'Notice'}
                    </span>
                    <h3 className="font-bold text-[14px] text-[var(--label)] leading-snug">
                      {item.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={e => handleDismissAnnouncement(e, item.id || item.createdAt)}
                    className="text-[var(--label-3)] hover:text-[var(--label)] p-1 rounded-md transition-colors"
                    aria-label={t('Dismiss')}
                  >
                    <Icon name="xmark" size={15} />
                  </button>
                </div>
                <p className="text-[13px] text-[var(--label-2)] leading-relaxed whitespace-pre-line mb-2">
                  {item.content || item.body || item.text}
                </p>
                {item.createdAt && (
                  <p className="text-[11px] text-[var(--label-3)]">
                    {isFa
                      ? toPersianDigits(new Date(item.createdAt).toLocaleDateString('fa-IR'))
                      : new Date(item.createdAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-6 px-4 bg-[var(--surface)] border border-dashed border-[var(--sep)]">
            <p className="text-[13px] text-[var(--label-3)]">
              {isFa ? 'هیچ اعلان عمومی جدیدی وجود ندارد.' : 'No general notifications at this time.'}
            </p>
          </div>
        )}
      </section>

      {/* EMPTY STATE (when everything is cleared) */}
      {!loading && !hasAnyItems && (
        <div className="card text-center py-12 px-4 flex flex-col items-center justify-center my-4 border border-dashed border-[var(--sep)]">
          <div className="w-16 h-16 rounded-3xl bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] mb-3 shadow-inner">
            <Icon name="bell" size={28} />
          </div>
          <h3 className="font-bold text-[16px] text-[var(--label)] mb-1">
            {isFa ? 'صندوق اعلانات خالی است' : 'No notifications'}
          </h3>
          <p className="text-[13px] text-[var(--label-2)] max-w-xs leading-normal">
            {isFa
              ? 'همه پیام‌ها، یادآورهای تمرین و هشدارهای مهم شما در این بخش نمایش داده می‌شوند.'
              : 'All messages, workout reminders, and important health alerts will appear here.'}
          </p>
        </div>
      )}

      {/* Quick Link to Reminder Settings */}
      <div className="mt-8 flex justify-center">
        <button
          type="button"
          onClick={openNotificationSettings}
          className="text-[13px] font-medium text-[var(--label-2)] hover:text-[var(--label)] flex items-center gap-2 py-2 px-4 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer shadow-xs active:scale-95"
        >
          <Icon name="sliders" size={15} />
          <span>{isFa ? 'تنظیمات و فیلتر اعلان‌ها' : 'Notification settings & filters'}</span>
        </button>
      </div>
    </div>
  )
}
