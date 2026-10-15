import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import {
  calcDrinkBedtimeImpact,
  calcLatestSafeTime,
  calcCaffeineCutoff,
  formatTime24,
  DEFAULT_CAFFEINE_SETTINGS,
  DEFAULT_CAFFEINE_DRINKS,
} from '../../../../lib/caffeine/caffeine.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'

export default function CaffeineWindowCard({
  entries = [],
  settings = DEFAULT_CAFFEINE_SETTINGS,
  dayDate = new Date(),
  now = new Date(),
  onLogDrink,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [selectedIndex, setSelectedIndex] = useState(0)

  // Curate 4 athletic & daily options: Espresso (60mg), Filter Brew (95mg), Pre-Workout Booster (200mg), Black Tea (47mg)
  const options = useMemo(() => {
    const list = [
      DEFAULT_CAFFEINE_DRINKS.find(d => d.id === 'espresso'),
      DEFAULT_CAFFEINE_DRINKS.find(d => d.id === 'brew'),
      DEFAULT_CAFFEINE_DRINKS.find(d => d.id === 'pre_workout'),
      DEFAULT_CAFFEINE_DRINKS.find(d => d.id === 'tea_black'),
    ].filter(Boolean)
    return list.length ? list : DEFAULT_CAFFEINE_DRINKS.slice(0, 4)
  }, [])

  const selectedDrink = options[selectedIndex] || options[0]

  const impact = useMemo(() => {
    return calcDrinkBedtimeImpact(
      selectedDrink.mg,
      now,
      dayDate,
      settings,
      entries
    )
  }, [selectedDrink, now, dayDate, settings, entries])

  const latestSafe = useMemo(() => {
    return calcLatestSafeTime(selectedDrink.mg, dayDate, settings, entries, 50)
  }, [selectedDrink, dayDate, settings, entries])

  const cutoff = useMemo(() => {
    return calcCaffeineCutoff(dayDate, settings)
  }, [dayDate, settings])

  const isSafe = impact.isSafe
  const statusColor = isSafe ? '#059669' : '#d97706'
  const statusBg = isSafe ? 'rgba(16, 185, 129, 0.09)' : 'rgba(245, 158, 11, 0.09)'

  const latestStr = latestSafe === null
    ? (isFa ? 'ظرفیت تکمیل' : 'Full')
    : latestSafe.getTime() < now.getTime()
      ? (isFa ? 'گذشته' : 'Passed')
      : formatTime24(latestSafe, isFa)

  return (
    <div
      className="card coffee"
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CardIcon name="timer" tone="coffee" size="md" />
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? 'هنوز می‌توانی؟ (شبیه‌ساز اثر خواب)' : 'Can You Still Drink?'}
            </h3>
            <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
              {isFa
                ? 'اثر مصرف نوشیدنی یا پمپ از همین لحظه تا زمان خواب'
                : 'Sleep impact if consumed right now'}
            </div>
          </div>
        </div>
      </div>

      {/* Drink Select Tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${options.length}, 1fr)`,
          gap: 6,
          marginBottom: 14,
        }}
      >
        {options.map((opt, i) => {
          const active = i === selectedIndex
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedIndex(i)}
              style={{
                padding: '8px 4px',
                borderRadius: 12,
                border: active ? '1.5px solid #A77450' : '1px solid var(--sep)',
                background: active ? 'rgba(167, 116, 80, 0.12)' : 'var(--surface-2)',
                color: active ? '#A77450' : 'var(--label-2)',
                fontWeight: active ? 700 : 500,
                fontSize: 11,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                transition: 'all 0.15s ease',
              }}
            >
              <Icon
                name={opt.kind === 'pre_workout' ? 'dumbbell' : opt.kind === 'tea' ? 'cup' : 'coffee'}
                style={{ fontSize: 16 }}
              />
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' }}>
                {opt.name.split(' ')[0]}
              </span>
              <span style={{ fontSize: 9.5, opacity: 0.8 }}>
                {toPersianDigits(opt.mg)} mg
              </span>
            </button>
          )
        })}
      </div>

      {/* Decision Impact Box */}
      <div
        style={{
          padding: '12px 14px',
          borderRadius: 14,
          background: statusBg,
          border: `1px solid ${statusColor}33`,
          marginBottom: 14,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: `${statusColor}22`,
            color: statusColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon name={isSafe ? 'target' : 'flame'} style={{ fontSize: 20 }} />
        </div>

        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: statusColor }}>
            {isSafe
              ? (isFa ? `یک ${selectedDrink.name} الان مشکلی برای خواب نمی‌سازد` : `One ${selectedDrink.name} is safe now`)
              : (isFa ? `یک ${selectedDrink.name} الان خواب عمیقت را مختل می‌کند` : `Will disrupt your deep sleep`)}
          </div>
          <div className="muted small" style={{ fontSize: 11, marginTop: 2, color: 'var(--label-2)' }}>
            {isFa
              ? `هنگام خواب حدود ${toPersianDigits(impact.totalAtBed)} mg در خون باقی می‌ماند (سطح فعلی: ${toPersianDigits(impact.baselineAtBed)} mg).`
              : `At bedtime ~${impact.totalAtBed}mg will remain (current: ${impact.baselineAtBed}mg).`}
          </div>
        </div>
      </div>

      {/* Latest Safe Moment vs User's Cutoff Window */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div
          style={{
            padding: '10px 12px',
            background: 'var(--surface-2)',
            borderRadius: 12,
            border: '1px solid var(--sep)',
            textAlign: 'center',
          }}
        >
          <div className="muted small" style={{ fontSize: 10 }}>
            {isFa ? 'آخرین فرصت مجاز' : 'Latest Safe Time'}
          </div>
          <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
            {latestStr}
          </div>
        </div>

        <div
          style={{
            padding: '10px 12px',
            background: 'var(--surface-2)',
            borderRadius: 12,
            border: '1px solid var(--sep)',
            textAlign: 'center',
          }}
        >
          <div className="muted small" style={{ fontSize: 10 }}>
            {isFa ? 'پایان پنجرهٔ روز' : 'Caffeine Cutoff'}
          </div>
          <div style={{ fontSize: 16, fontWeight: 800, color: '#A77450', marginTop: 2 }}>
            {formatTime24(cutoff, isFa)}
          </div>
        </div>
      </div>

      {/* Action Button: Quick Log */}
      {onLogDrink && (
        <button
          type="button"
          onClick={() => onLogDrink(selectedDrink)}
          style={{
            width: '100%',
            padding: '10px 14px',
            background: 'transparent',
            border: '1.5px solid #A77450',
            color: '#A77450',
            borderRadius: 12,
            fontWeight: 700,
            fontSize: 13,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Icon name="plus" style={{ fontSize: 16 }} />
          <span>{isFa ? `ثبت ${selectedDrink.name}` : `Log ${selectedDrink.name}`}</span>
        </button>
      )}
    </div>
  )
}
