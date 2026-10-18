import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import SleepScore3dOrb from '../../../today/features/sleep/SleepScore3dOrb.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'

export default function SleepTelemetryCard({
  durationMinutes = 465, // 7h 45m
  score = 88,
  deepMinutes = 110,
  remMinutes = 95,
  lightMinutes = 240,
  awakeMinutes = 20,
  hasData = durationMinutes != null,
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isAvailable = hasData && durationMinutes != null
  const hours = isAvailable ? Math.floor(durationMinutes / 60) : 0
  const mins = isAvailable ? durationMinutes % 60 : 0

  const insightText = !isAvailable
    ? (isFa ? 'داده‌های پایش خواب پس از بیدار شدن و همگام‌سازی سنسور ساعت ثبت می‌شوند' : 'Sleep stages will appear once wearable syncs morning session')
    : score != null && score >= 85
    ? (isFa ? 'کیفیت خواب عالی؛ ترشح هورمون رشد و ترمیم فیبرهای عضلانی' : 'Optimal sleep quality; peak muscle tissue repair')
    : score != null && score >= 70
    ? (isFa ? 'خواب پایدار؛ ریکاوری عضلانی مناسب و تجدید قوا' : 'Solid restorative sleep and recovery achieved')
    : (isFa ? 'کسری خواب ثبت شده؛ نیاز به استراحت و ریکاوری' : 'Sleep debt detected; extra rest recommended')

  return (
    <div
      className="card blue"
      data-tone="blue"
      onClick={onClick}
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      {/* 1. Header Row */}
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
            <h3
              style={{
                margin: 0,
                fontSize: 15,
                fontWeight: 800,
                color: 'var(--label)',
                letterSpacing: '-0.02em',
              }}
            >
              {isFa ? 'پایش خواب و استیج‌ها' : 'Sleep Telemetry & Stages'}
            </h3>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isAvailable
                ? (isFa ? 'تفکیک دقیق فازهای عمیق، REM و سبک با سنسور ساعت' : 'Wearable polysomnography & stage telemetry')
                : (isFa ? 'هنوز خوابی ثبت نشده است' : 'No sleep recorded today')}
            </div>
          </div>
        </div>

        {/* Standard Icon Details Button */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            if (onClick) onClick()
          }}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title={isFa ? 'مشاهده جزئیات خواب' : 'View sleep details'}
          aria-label={isFa ? 'مشاهده جزئیات خواب' : 'View sleep details'}
        >
          <Icon name="chevronRight" style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Primary Metric & Health Insight Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          margin: '4px 0 14px',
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
              {isAvailable ? `${toPersianDigits(hours)}:${toPersianDigits(String(mins).padStart(2, '0'))}` : '--'}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              {isFa ? 'ساعت خواب موثر' : 'hours asleep'}
            </span>
          </div>

          <div
            style={{
              marginTop: 6,
              fontSize: 12.5,
              fontWeight: 500,
              color: 'var(--label-2)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {insightText}
          </div>
        </div>

        <SleepScore3dOrb score={isAvailable ? score : null} size={86} />
      </div>

      {/* 3. Multi-color Stage Progress Bar */}
      <div
        style={{
          width: '100%',
          backgroundColor: 'var(--surface-2)',
          height: 10,
          borderRadius: 999,
          overflow: 'hidden',
          display: 'flex',
          gap: 2,
          padding: 1.5,
          border: '1px solid var(--border)',
          marginBottom: 12,
        }}
      >
        {isAvailable && durationMinutes > 0 ? (
          <>
            <div
              style={{
                backgroundColor: '#4F46E5',
                borderRadius: '999px 0 0 999px',
                width: `${((deepMinutes || 0) / durationMinutes) * 100}%`,
              }}
              title={isFa ? 'خواب عمیق' : 'Deep'}
            />
            <div
              style={{
                backgroundColor: '#0284C7',
                width: `${((remMinutes || 0) / durationMinutes) * 100}%`,
              }}
              title="REM"
            />
            <div
              style={{
                backgroundColor: '#38BDF8',
                width: `${((lightMinutes || 0) / durationMinutes) * 100}%`,
              }}
              title={isFa ? 'خواب سبک' : 'Light'}
            />
            <div
              style={{
                backgroundColor: '#F59E0B',
                borderRadius: '0 999px 999px 0',
                width: `${((awakeMinutes || 0) / durationMinutes) * 100}%`,
              }}
              title={isFa ? 'بیداری' : 'Awake'}
            />
          </>
        ) : (
          <div style={{ width: '100%', backgroundColor: 'var(--surface-3)', borderRadius: 999 }} />
        )}
      </div>

      {/* 4. Sub-metrics Breakdown Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 6,
          paddingTop: 10,
          borderTop: '1px solid var(--border)',
          textAlign: 'center',
        }}
      >
        <div style={{ padding: '6px', borderRadius: 10, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10, color: 'var(--label-2)', display: 'block' }}>{isFa ? 'عمیق' : 'Deep'}</span>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#4F46E5' }}>
            {isAvailable && deepMinutes != null ? `${toPersianDigits(deepMinutes)} ${isFa ? 'د' : 'm'}` : '--'}
          </span>
        </div>
        <div style={{ padding: '6px', borderRadius: 10, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10, color: 'var(--label-2)', display: 'block' }}>REM</span>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#0284C7' }}>
            {isAvailable && remMinutes != null ? `${toPersianDigits(remMinutes)} ${isFa ? 'د' : 'm'}` : '--'}
          </span>
        </div>
        <div style={{ padding: '6px', borderRadius: 10, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10, color: 'var(--label-2)', display: 'block' }}>{isFa ? 'سبک' : 'Light'}</span>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#0284C7' }}>
            {isAvailable && lightMinutes != null ? `${toPersianDigits(lightMinutes)} ${isFa ? 'د' : 'm'}` : '--'}
          </span>
        </div>
        <div style={{ padding: '6px', borderRadius: 10, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10, color: 'var(--label-2)', display: 'block' }}>{isFa ? 'بیداری' : 'Awake'}</span>
          <span style={{ fontSize: 12, fontWeight: 800, color: '#F59E0B' }}>
            {isAvailable && awakeMinutes != null ? `${toPersianDigits(awakeMinutes)} ${isFa ? 'د' : 'm'}` : '--'}
          </span>
        </div>
      </div>
    </div>
  )
}
