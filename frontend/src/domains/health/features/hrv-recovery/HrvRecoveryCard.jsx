import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  HealthCardShell,
  HealthCardHeader,
  HealthMetricRow,
  HealthInlineStats,
  HealthGhostChart,
} from '../../components/HealthCardPrimitives.jsx'

export default function HrvRecoveryCard({
  hrvMs = 64,
  baselineMs = 58,
  readinessScore = 84,
  status = 'optimal',
  hasData = hrvMs != null,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const fmt = (val) => (isFa ? toPersianDigits(String(val)) : String(val))
  const isAvailable = hasData && hrvMs != null
  const diff = isAvailable && baselineMs != null ? hrvMs - baselineMs : null
  const isAbove = diff != null ? diff >= 0 : true

  const statusConfig = {
    optimal: {
      label: isFa ? 'ریکاوری عالی' : 'Optimal Readiness',
      tone: 'good',
      color: '#079B76',
    },
    balanced: {
      label: isFa ? 'متعادل و پایدار' : 'Balanced',
      tone: 'info',
      color: '#0284C7',
    },
    strained: {
      label: isFa ? 'تنش عصبی' : 'Strained',
      tone: 'alert',
      color: '#DC2626',
    },
  }[status] || {
    label: isFa ? 'متعادل' : 'Balanced',
    tone: 'info',
    color: '#0284C7',
  }

  // Map HRV ratio vs baseline onto a 3-zone autonomic scale (0..100%)
  const ratio = isAvailable && baselineMs > 0 ? hrvMs / baselineMs : 1
  const markerPos = Math.max(8, Math.min(94, ((ratio - 0.6) / 0.75) * 100))

  return (
    <HealthCardShell
      variant="hrv"
      toneClass="purple"
      dataTone="purple"
      onClick={onClick}
    >
      <HealthCardHeader
        title={isFa ? 'تغییرپذیری ضربان (HRV)' : 'HRV & Recovery'}
        subtitle={
          isAvailable
            ? isFa ? 'توازن سیستم عصبی · پایش شبانه' : 'Autonomic balance · Overnight'
            : isFa ? 'هنوز داده‌ای ثبت نشده است' : 'No data yet'
        }
        icon="heart"
        iconColor="#0EA5E9"
        whiteIconTile
        openLabel={isFa ? 'مشاهده جزئیات ریکاوری عصبی' : 'View HRV details'}
        onOpen={onClick}
      />

      <HealthMetricRow
        value={isAvailable ? fmt(hrvMs) : '--'}
        unit="ms"
        caption={
          isAvailable && readinessScore != null
            ? isFa ? `آمادگی ${fmt(readinessScore)}٪` : `Readiness ${readinessScore}%`
            : null
        }
        statusLabel={isAvailable ? statusConfig.label : isFa ? 'بدون داده' : 'No data'}
        statusTone={isAvailable ? statusConfig.tone : 'neutral'}
      />

      {isAvailable ? (
        /* Delband Zone-Banded Autonomic Balance Scale */
        <div className="mt-3.5 rounded-[16px] bg-[#F7F7F9] dark:bg-white/[0.04] px-3 pt-3 pb-2.5 border border-black/[0.03] dark:border-white/[0.05]">
          <div className="relative h-4 flex items-center" dir="ltr">
            <div className="w-full h-2.5 rounded-full overflow-hidden flex gap-[2px]">
              <div className="h-full bg-[#F87171]/80 rounded-s-full" style={{ width: '30%' }} />
              <div className="h-full bg-[#60A5FA]/80" style={{ width: '35%' }} />
              <div className="h-full bg-[#34D399]/85 rounded-e-full" style={{ width: '35%' }} />
            </div>

            <div
              className="health-marker-pop absolute top-1/2 -translate-y-1/2 w-[18px] h-[18px] rounded-full bg-white dark:bg-slate-900 shadow-[0_2px_6px_rgba(0,0,0,0.22)] flex items-center justify-center"
              style={{ left: `${markerPos}%` }}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: statusConfig.color }} />
            </div>
          </div>

          <div className="mt-1.5 flex items-center justify-between text-[10px] font-semibold">
            <span className="text-[#EF4444]">{isFa ? 'خستگی' : 'Strained'}</span>
            <span className="text-[#0284C7]">{isFa ? 'متعادل' : 'Balanced'}</span>
            <span className="text-[#079B76]">{isFa ? 'ریکاوری عالی' : 'Optimal'}</span>
          </div>
        </div>
      ) : (
        <HealthGhostChart
          shape="line"
          accent="#61C8F7"
          caption={isFa ? 'پایش HRV با اتصال پایشگر' : 'HRV requires overnight tracker'}
        />
      )}

      <HealthInlineStats
        items={[
          {
            label: isFa ? 'خط پایه فردی' : 'Baseline',
            value: isAvailable && baselineMs != null ? `${fmt(baselineMs)} ms` : '--',
            dotColor: '#61C8F7',
          },
          {
            label: isFa ? 'انحراف روزانه' : 'Daily Delta',
            value:
              isAvailable && diff != null
                ? `${isAbove ? '+' : ''}${fmt(diff)} ms`
                : '--',
            valueColor: isAvailable && diff != null ? (isAbove ? '#079B76' : '#DC2626') : undefined,
            dotColor: isAbove ? '#10B981' : '#EF4444',
          },
          {
            label: isFa ? 'وضعیت CNS' : 'CNS State',
            value: isAvailable ? statusConfig.label : '--',
            valueColor: isAvailable ? statusConfig.color : undefined,
            dotColor: statusConfig.color,
          },
        ]}
      />

    </HealthCardShell>
  )
}
