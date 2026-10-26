import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { todayISO } from '../../../../lib/i18n/format.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import {
  calcCaffeineDaySummary,
  addCaffeineEntry,
  formatTime24,
  DEFAULT_CAFFEINE_SETTINGS,
  DEFAULT_CAFFEINE_DRINKS,
  SLEEP_THRESHOLD_MG,
} from '../../../../lib/caffeine/caffeine.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import CaffeineCupSvg from './CaffeineCupSvg.jsx'

export default function CaffeineTodayCard({ S, today = todayISO() }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const recoveryGoals = S?.goals?.recovery || {}
  const summary = useMemo(() => {
    const base = { ...DEFAULT_CAFFEINE_SETTINGS }
    if (recoveryGoals.maxCaffeineMg) {
      base.dailyGoal = Number(recoveryGoals.maxCaffeineMg)
    }
    if (recoveryGoals.caffeineCutoffHoursBeforeSleep) {
      base.bufferHours = Number(recoveryGoals.caffeineCutoffHoursBeforeSleep)
    }
    if (recoveryGoals.targetBedTime) {
      const parts = String(recoveryGoals.targetBedTime).split(':').map(Number)
      if (Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
        base.bedtime = parts[0] * 60 + parts[1]
      }
    }
    const merged = { ...base, ...(S?.caffeine?.settings || {}) }
    return calcCaffeineDaySummary(S?.caffeine, today, new Date(), merged)
  }, [S?.caffeine, today, recoveryGoals])

  const cutoffStr = formatTime24(summary.cutoffTime, isFa)
  const isWindowOpen = new Date().getTime() < summary.cutoffTime.getTime()

  // Quick Add Preset
  const handleQuickAdd = (e, drinkId) => {
    e.stopPropagation()
    const drink = DEFAULT_CAFFEINE_DRINKS.find(d => d.id === drinkId)
    if (!drink) return

    update(draft => {
      const nextCaffeine = addCaffeineEntry(draft.caffeine, today, {
        drinkId: drink.id,
        name: drink.name,
        kind: drink.kind,
        serving: drink.serving,
        mgPerServing: drink.mg,
        servings: 1,
        mg: drink.mg,
        at: new Date().toISOString(),
      })
      draft.caffeine = nextCaffeine
    }, false)

    toast(
      isFa
        ? `${drink.name} ثبت شد (+${toPersianDigits(drink.mg)} mg)`
        : `Added ${drink.name} (+${drink.mg}mg)`
    )
  }

  const statusLabel = isWindowOpen
    ? (isFa ? `پایان پنجره: ${cutoffStr}` : `Cutoff: ${cutoffStr}`)
    : (isFa ? 'پنجرهٔ خواب بسته شد' : 'Cutoff Passed')

  const statusTone = isWindowOpen ? '#A77450' : '#8C73CC'
  const isBedSafe = summary.remainingAtBed <= SLEEP_THRESHOLD_MG

  return (
    <div
      className="card coffee"
      onClick={() => nav('/caffeine')}
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      {/* 1. Standardized Header Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <CardIcon name="coffee" tone="coffee" size="md" />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <h3
                style={{
                  margin: 0,
                  fontSize: 15,
                  fontWeight: 800,
                  color: 'var(--label)',
                  letterSpacing: '-0.02em',
                }}
              >
                {isFa ? 'پنجرهٔ کافئین و خواب' : 'Caffeine & Sleep'}
              </h3>
         
            </div>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isFa
                ? `${toPersianDigits(summary.totalMg)} از ${toPersianDigits(summary.goal)} میلی‌گرم سقف مجاز`
                : `${summary.totalMg} / ${summary.goal} mg daily cap`}
            </div>
          </div>
        </div>

        {/* Standard Icon Details Button */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            nav('/caffeine')
          }}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title={isFa ? 'مشاهده جزئیات پنجرهٔ کافئین' : 'View details'}
          aria-label="View details"
        >
          <Icon name={isFa ? 'chevronRight' : 'chevronRight'} style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Focused Metrics & 3D Animated Cup Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Main Dosage Metric */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
            <span style={{ fontSize: 30, fontWeight: 900, color: '#A77450', letterSpacing: '-0.03em' }}>
              {toPersianDigits(summary.totalMg)}
            </span>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#A77450', opacity: 0.85 }}>
              mg
            </span>
            <span className="muted small" style={{ fontSize: 11, marginInlineStart: 6 }}>
              {isFa
                ? (summary.isOverGoal ? 'بالاتر از سقف' : `(${toPersianDigits(summary.goalPct)}٪)`)
                : `(${summary.goalPct}%)`}
            </span>
          </div>

          {/* Minimal Clean Cap Progress Bar */}
          <div
            style={{
              height: 5,
              borderRadius: 99,
              background: 'var(--surface-3)',
              overflow: 'hidden',
              marginTop: 6,
              marginBottom: 10,
              maxWidth: 180,
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${Math.min(100, summary.goalPct)}%`,
                background: summary.isOverGoal
                  ? '#d97706'
                  : 'linear-gradient(90deg, #A77450, #C4916B)',
                borderRadius: 99,
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          {/* Key Quick Badges: Cutoff & Bedtime Blood Level */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <div
              style={{
                padding: '4px 8px',
                borderRadius: 8,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                fontSize: 10.5,
                fontWeight: 600,
                color: 'var(--label)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Icon name="clock" style={{ fontSize: 11, color: '#A77450' }} />
              <span>
                {isFa ? `کات‌آف: ${cutoffStr}` : `Cutoff: ${cutoffStr}`}
              </span>
            </div>

            <div
              style={{
                padding: '4px 8px',
                borderRadius: 8,
                background: isBedSafe ? 'rgba(16, 185, 129, 0.08)' : 'rgba(217, 119, 6, 0.08)',
                border: `1px solid ${isBedSafe ? '#059669' : '#d97706'}33`,
                fontSize: 10.5,
                fontWeight: 700,
                color: isBedSafe ? '#059669' : '#d97706',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Icon name={isBedSafe ? 'check' : 'moon'} style={{ fontSize: 11 }} />
              <span>
                {isFa
                  ? `خواب: ~${toPersianDigits(summary.remainingAtBed)} mg`
                  : `Sleep: ~${summary.remainingAtBed}mg`}
              </span>
            </div>
          </div>
        </div>

        {/* 3D Animated Cup Component */}
        <CaffeineCupSvg size={86} />
      </div>

      {/* 3. Streamlined Quick Add Presets */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
        <button
          type="button"
          onClick={e => handleQuickAdd(e, 'espresso')}
          style={{
            padding: '7px 4px',
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
            borderRadius: 10,
            fontSize: 11,
            fontWeight: 700,
            color: 'var(--label)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            transition: 'background 0.15s ease',
          }}
        >
          <Icon name="coffee" style={{ fontSize: 13, color: '#A77450' }} />
          <span>{isFa ? 'اسپرسو' : 'Espresso'}</span>
          <span style={{ fontSize: 9.5, opacity: 0.65 }}>+۶۰</span>
        </button>

        <button
          type="button"
          onClick={e => handleQuickAdd(e, 'brew')}
          style={{
            padding: '7px 4px',
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
            borderRadius: 10,
            fontSize: 11,
            fontWeight: 700,
            color: 'var(--label)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            transition: 'background 0.15s ease',
          }}
        >
          <Icon name="cup" style={{ fontSize: 13, color: '#A77450' }} />
          <span>{isFa ? 'قهوه دمی' : 'Brew'}</span>
          <span style={{ fontSize: 9.5, opacity: 0.65 }}>+۹۵</span>
        </button>

        <button
          type="button"
          onClick={e => handleQuickAdd(e, 'pre_workout')}
          style={{
            padding: '7px 4px',
            background: 'rgba(217, 119, 6, 0.08)',
            border: '1px solid rgba(217, 119, 6, 0.25)',
            borderRadius: 10,
            fontSize: 11,
            fontWeight: 700,
            color: '#d97706',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            transition: 'background 0.15s ease',
          }}
        >
          <Icon name="dumbbell" style={{ fontSize: 13 }} />
          <span>{isFa ? 'پمپ تمرین' : 'Pre-Workout'}</span>
          <span style={{ fontSize: 9.5, opacity: 0.85 }}>+۲۰۰</span>
        </button>
      </div>
    </div>
  )
}
