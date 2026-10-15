import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { todayISO } from '../../../../lib/i18n/format.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import {
  sleepOf,
  calculateSleepNeed,
  calculateSleepScore,
  formatDurationFa,
  withNapAdded,
} from '../../../../lib/sleep/sleep-model.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import SleepMoon3dSvg from './SleepMoon3dSvg.jsx'
import SleepLogModalSheet from './SleepLogModalSheet.jsx'

export default function SleepTodayCard({ S, today = todayISO() }) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const sleepEntry = useMemo(() => sleepOf(S, today), [S, today])
  const needInfo = useMemo(() => calculateSleepNeed(S, today), [S, today])
  const evalScore = useMemo(
    () => calculateSleepScore(sleepEntry, needInfo.needMinutes),
    [sleepEntry, needInfo.needMinutes]
  )

  const hasRecorded = sleepEntry.recorded && sleepEntry.totalMinutes > 0

  const handleOpenLog = e => {
    if (e) e.stopPropagation()
    openSheet(close => <SleepLogModalSheet close={close} targetIso={today} />)
  }

  const handleQuickNap = (e, minutes) => {
    e.stopPropagation()
    update(draft => {
      const next = withNapAdded(draft, today, minutes)
      draft.sleep = next.sleep
    }, false)

    toast(
      isFa
        ? `چرت ریکاوری ثبت شد (+${toPersianDigits(minutes)} دقیقه)`
        : `Added ${minutes}m recovery nap`
    )
  }

  const progressPct = needInfo.needMinutes > 0
    ? Math.min(100, Math.round((sleepEntry.totalMinutes / needInfo.needMinutes) * 100))
    : 0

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
      {/* 1. Card Header */}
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
                {isFa ? 'خواب و ریکاوری عصبی' : 'Sleep & Recovery'}
              </h3>
              {hasRecorded && (
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 6,
                    backgroundColor: `${evalScore.tone}18`,
                    color: evalScore.tone,
                  }}
                >
                  {evalScore.pillFa}
                </span>
              )}
            </div>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {hasRecorded
                ? (isFa
                    ? `${formatDurationFa(sleepEntry.totalMinutes)} از ${formatDurationFa(needInfo.needMinutes)} نیاز تمرین`
                    : `${Math.round(sleepEntry.totalMinutes / 60)}h / ${Math.round(needInfo.needMinutes / 60)}h needed`)
                : (isFa
                    ? `خواب مورد نیاز تمرین: ${formatDurationFa(needInfo.needMinutes)}`
                    : `Estimated need: ${Math.round(needInfo.needMinutes / 60)}h`)}
            </div>
          </div>
        </div>

        {/* Details Arrow */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            nav('/sleep')
          }}
          className="iconbtn"
          aria-label={isFa ? 'صفحه کامل خواب' : 'Sleep View'}
          style={{ width: 32, height: 32, flexShrink: 0 }}
        >
          <Icon name="chevronLeft" style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Visual Center Hero */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          margin: '4px 0 16px',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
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
            {hasRecorded && (
              <span style={{ fontSize: 13, fontWeight: 700, color: evalScore.tone }}>
                ({toPersianDigits(progressPct)}٪)
              </span>
            )}
          </div>

          <p
            style={{
              margin: '6px 0 0',
              fontSize: 12,
              lineHeight: 1.5,
              color: 'var(--label-2)',
            }}
          >
            {hasRecorded
              ? (sleepEntry.napMinutes > 0
                  ? (isFa
                      ? `شامل ${toPersianDigits(sleepEntry.napMinutes)} دقیقه چرت ریکاوری نیمروزی`
                      : `Includes ${sleepEntry.napMinutes}m nap`)
                  : (isFa ? 'خواب پیوسته شبانه بدون چرت' : 'Full overnight sleep'))
              : (isFa
                  ? 'ثبت خواب دیشب برای کالیبراسیون دقیق ریکاوری و توان تمرینی'
                  : 'Log last night to calibrate CNS readiness')}
          </p>

          {/* Progress Capsule Bar */}
          <div
            style={{
              marginTop: 10,
              height: 7,
              borderRadius: 9999,
              backgroundColor: 'rgba(0, 0, 0, 0.05)',
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progressPct}%`,
                borderRadius: 9999,
                backgroundColor: evalScore.tone,
                transition: 'width 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
          </div>
        </div>

        {/* 3D Moon & Dream Orb */}
        <div style={{ flexShrink: 0 }}>
          <SleepMoon3dSvg size={76} score={evalScore.score} />
        </div>
      </div>

      {/* 3. Action Chips Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
          paddingTop: 10,
          borderTop: '1px solid rgba(0, 0, 0, 0.05)',
        }}
      >
        <button
          type="button"
          onClick={handleOpenLog}
          className="btn"
          style={{
            flex: 1,
            minWidth: 120,
            height: 36,
            borderRadius: 12,
            backgroundColor: '#0284C7',
            color: '#FFFFFF',
            fontSize: 12,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          <Icon name="editNote" style={{ fontSize: 14 }} />
          <span>{hasRecorded ? (isFa ? 'ویرایش خواب' : 'Edit') : (isFa ? 'ثبت خواب دیشب' : 'Log Sleep')}</span>
        </button>

        {/* Quick Nap Preset Buttons */}
        <button
          type="button"
          onClick={e => handleQuickNap(e, 20)}
          className="btn"
          title={isFa ? 'ثبت سریع ۲۰ دقیقه چرت' : 'Quick 20m nap'}
          style={{
            height: 36,
            padding: '0 12px',
            borderRadius: 12,
            backgroundColor: 'rgba(2, 132, 199, 0.1)',
            color: '#0284C7',
            fontSize: 11.5,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            border: '1px solid rgba(2, 132, 199, 0.2)',
            cursor: 'pointer',
          }}
        >
          <Icon name="bolt" style={{ fontSize: 13 }} />
          <span>+۲۰ د چرت</span>
        </button>

        <button
          type="button"
          onClick={e => handleQuickNap(e, 45)}
          className="btn"
          title={isFa ? 'ثبت سریع ۴۵ دقیقه چرت ریکاوری' : 'Quick 45m nap'}
          style={{
            height: 36,
            padding: '0 12px',
            borderRadius: 12,
            backgroundColor: 'rgba(2, 132, 199, 0.1)',
            color: '#0284C7',
            fontSize: 11.5,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            border: '1px solid rgba(2, 132, 199, 0.2)',
            cursor: 'pointer',
          }}
        >
          <Icon name="moon" style={{ fontSize: 13 }} />
          <span>+۴۵ د</span>
        </button>
      </div>
    </div>
  )
}
