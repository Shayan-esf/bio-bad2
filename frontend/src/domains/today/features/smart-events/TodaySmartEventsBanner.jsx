import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { todayISO } from '../../../../lib/i18n/format.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import { detectTodayEvents } from './smart-events-detector.js'
import { api } from '../../../../lib/api/api.js'
import { useUI } from '../../../../store/ui/useUI.js'
import WorkoutRoutinePreviewSheet from './WorkoutRoutinePreviewSheet.jsx'

export default function TodaySmartEventsBanner({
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

  if (!currentEvent) return null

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

  // Tone color schemes
  const toneStyles = {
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

  const tone = toneStyles[currentEvent.tone] || toneStyles.blue

  const categoryLabels = {
    workout: isFa ? 'یادآور تمرین' : 'Workout Reminder',
    remarketing: isFa ? 'پیشنهاد ویژه' : 'Special Offer',
    weight: isFa ? 'ثبت وزن' : 'Weight Tracking',
    calorie: isFa ? 'کالری و انرژی' : 'Nutrition',
    gym: isFa ? 'اشتراک باشگاه' : 'Gym Membership',
    health: isFa ? 'سلامت و ریکاوری' : 'Recovery',
  }
  const categoryLabel = categoryLabels[currentEvent.category] || (isFa ? 'رویداد هوشمند' : 'Smart Event')

  return (
    <section className="mb-3" aria-label={isFa ? 'اعلان‌ها و هشدارهای هوشمند روز' : 'Smart Daily Notifications'}>
      <div
        className="card"
        style={{
          padding: '10px 13px',
          background: tone.bg,
          border: `1px solid ${tone.border}`,
          borderRadius: 'var(--r-card, 16px)',
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.2s ease',
        }}
      >
        {/* Top Control Bar (Category Badge + Capsule Paging + Dismiss) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', minWidth: 0 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '2.5px 8px',
                borderRadius: 999,
                background: 'color-mix(in srgb, var(--surface) 88%, transparent)',
                border: `1px solid ${tone.border}`,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: tone.accent,
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  color: tone.accent,
                  letterSpacing: '0.01em',
                }}
              >
                {categoryLabel}
              </span>
            </div>

            {/* Discount Code Pill */}
            {currentEvent.discountCode && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: 8,
                  background: 'color-mix(in srgb, var(--surface) 90%, transparent)',
                  color: tone.accent,
                  border: `1px dashed ${tone.accent}`,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                }}
                title={isFa ? 'کد تخفیف اختصاصی' : 'Promo Code'}
              >
                <Icon name="tag" size={10} />
                <span style={{ direction: 'ltr', unicodeBidi: 'isolate', letterSpacing: '0.04em' }}>
                  {currentEvent.discountCode}
                </span>
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            {activeEvents.length > 1 && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 2,
                  padding: '2px 6px',
                  borderRadius: 999,
                  background: 'color-mix(in srgb, var(--surface) 80%, transparent)',
                  border: '1px solid var(--sep)',
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: 'var(--label-2)',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                }}
              >
                <button
                  type="button"
                  onClick={handlePrev}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'transparent',
                    border: 'none',
                    color: 'inherit',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                  title={isFa ? 'قبلی' : 'Previous'}
                  aria-label={isFa ? 'رویداد قبلی' : 'Previous event'}
                >
                  <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} size={11} style={{ transform: 'none' }} />
                </button>
                <span style={{ minWidth: 28, textAlign: 'center', fontVariantNumeric: 'tabular-nums', fontSize: 10, fontWeight: 800 }}>
                  {isFa
                    ? `${toPersianDigits(safeIndex + 1)} از ${toPersianDigits(activeEvents.length)}`
                    : `${safeIndex + 1} / ${activeEvents.length}`}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'transparent',
                    border: 'none',
                    color: 'inherit',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                  title={isFa ? 'بعدی' : 'Next'}
                  aria-label={isFa ? 'رویداد بعدی' : 'Next event'}
                >
                  <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={11} style={{ transform: 'none' }} />
                </button>
              </div>
            )}

            {/* Dismiss Cross Button */}
            <button
              type="button"
              onClick={e => handleDismiss(e, currentEvent.id)}
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: 'color-mix(in srgb, var(--surface) 80%, transparent)',
                border: '1px solid var(--sep)',
                color: 'var(--label-muted)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
                transition: 'all 0.15s ease',
              }}
              title={isFa ? 'بستن' : 'Dismiss'}
              aria-label={isFa ? 'بستن' : 'Dismiss'}
            >
              <Icon name="xmark" size={11} />
            </button>
          </div>
        </div>

        {/* Event Body Row */}
        <div
          onClick={handleAction}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            cursor: 'pointer',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: '1 1 200px' }}>
            {/* Visual Icon Box */}
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                background: tone.iconBg,
                color: tone.accent,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon name={currentEvent.icon || 'bell'} size={18} />
            </div>

            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 800,
                  color: 'var(--label)',
                  lineHeight: 1.35,
                  letterSpacing: '-0.01em',
                }}
              >
                {isFa ? currentEvent.titleFa : currentEvent.titleEn}
              </div>
              <div
                style={{
                  fontSize: 11.5,
                  lineHeight: 1.45,
                  color: 'var(--label-2)',
                  marginTop: 2,
                }}
              >
                {isFa ? currentEvent.descFa : currentEvent.descEn}
              </div>
            </div>
          </div>

          {/* Action Button */}
          <div style={{ flexShrink: 0, marginInlineStart: 'auto' }}>
            <button
              type="button"
              onClick={handleAction}
              style={{
                padding: '6px 13px',
                borderRadius: 11,
                background: tone.btnBg,
                color: '#FFFFFF',
                fontSize: 11.5,
                fontWeight: 800,
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                whiteSpace: 'nowrap',
                boxShadow: '0 2px 8px color-mix(in srgb, var(--label) 12%, transparent)',
                transition: 'transform 0.15s ease, opacity 0.15s ease',
              }}
            >
              <span>{isFa ? currentEvent.actionLabelFa : currentEvent.actionLabelEn}</span>
              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={10} style={{ transform: 'none' }} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
