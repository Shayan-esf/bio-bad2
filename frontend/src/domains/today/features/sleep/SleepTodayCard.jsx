import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { todayISO } from '../../../../lib/i18n/format.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import {
  sleepOf,
  calculateSleepNeed,
  calculateSleepScore,
  formatDurationFa,
} from '../../../../lib/sleep/sleep-model.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import SleepScore3dOrb from './SleepScore3dOrb.jsx'

/**
 * SleepTodayCard
 * Standardized glanceable card matching Caffeine/Hydration/Nutrition cards.
 * Displays duration metric, target sleep need, and an interactive 3D Score Orb.
 */
export default function SleepTodayCard({ S, today = todayISO() }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'

  const sleepEntry = useMemo(() => sleepOf(S, today), [S, today])
  const needInfo = useMemo(() => calculateSleepNeed(S, today), [S, today])
  const evalScore = useMemo(
    () => calculateSleepScore(sleepEntry, needInfo.needMinutes),
    [sleepEntry, needInfo.needMinutes]
  )

  const hasRecorded = sleepEntry.recorded && sleepEntry.totalMinutes > 0

  return (
    <div
      className="card blue"
      onClick={() => nav('/sleep')}
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      {/* 1. Standardized Header Row matching CaffeineTodayCard */}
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
          <CardIcon name="moon" tone="blue" size="md" />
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
                {isFa ? 'پنجرهٔ خواب و ریکاوری' : 'Sleep & Recovery Window'}
              </h3>
            </div>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {hasRecorded
                ? (isFa
                    ? `${formatDurationFa(sleepEntry.totalMinutes)} از ${formatDurationFa(needInfo.needMinutes)} نیاز هدف تمرینی`
                    : `${Math.round(sleepEntry.totalMinutes / 60)}h / ${Math.round(needInfo.needMinutes / 60)}h target need`)
                : (isFa
                    ? `نیاز تخمینی هدف تمرین: ${formatDurationFa(needInfo.needMinutes)}`
                    : `Estimated need: ${Math.round(needInfo.needMinutes / 60)}h`)}
            </div>
          </div>
        </div>

        {/* Standard Icon Details Button */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            nav('/sleep')
          }}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title={isFa ? 'مشاهده جزئیات خواب' : 'View sleep details'}
          aria-label={isFa ? 'مشاهده جزئیات خواب' : 'View sleep details'}
        >
          <Icon name="chevronRight" style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Focused Metrics & 3D Interactive Score Orb Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          margin: '2px 0 4px',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          {/* Main Duration Metric */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: 28,
                fontWeight: 900,
                color: 'var(--label)',
                letterSpacing: '-0.03em',
                lineHeight: 1.1,
              }}
            >
              {hasRecorded
                ? formatDurationFa(sleepEntry.totalMinutes)
                : (isFa ? 'هنوز ثبت نشده' : 'Not Logged')}
            </span>
          </div>

          {/* Contextual Subtitle */}
          <p
            style={{
              margin: '8px 0 0',
              fontSize: 12,
              lineHeight: 1.5,
              color: 'var(--label-2)',
            }}
          >
            {hasRecorded
              ? (isFa
                  ? `هدف تمرینی دیشب: ${formatDurationFa(needInfo.needMinutes)}${
                      sleepEntry.napMinutes > 0
                        ? ` (شامل ${toPersianDigits(sleepEntry.napMinutes)} د چرت ریکاوری)`
                        : ''
                    }`
                  : `Target sleep need: ${Math.round(needInfo.needMinutes / 60)}h${
                      sleepEntry.napMinutes > 0 ? ` (+${sleepEntry.napMinutes}m nap)` : ''
                    }`)
              : (isFa
                  ? `خواب مورد نیاز تمرین: ${formatDurationFa(needInfo.needMinutes)}`
                  : `Estimated need: ${Math.round(needInfo.needMinutes / 60)}h`)}
          </p>
        </div>

        {/* 3D Interactive Score Orb */}
        <div style={{ flexShrink: 0, paddingInlineStart: 8 }}>
          <SleepScore3dOrb
            size={76}
            score={evalScore.score}
          />
        </div>
      </div>
    </div>
  )
}
