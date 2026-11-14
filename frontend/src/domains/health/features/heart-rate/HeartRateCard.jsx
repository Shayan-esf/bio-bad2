import { useMemo } from 'react'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import HeartPulse3dSvg from '../../components/HeartPulse3dSvg.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  getHeartZone,
  getHrvStatus,
} from '../../lib/heart/heart-helper.js'

export default function HeartRateCard({
  currentBpm = 72,
  restingBpm = 58,
  minBpm = 52,
  maxBpm = 148,
  status = 'resting',
  hrvMs = 64,
  baselineMs = 58,
  readinessScore = 84,
  hrvStatus = null,
  hasData = (restingBpm != null || currentBpm != null),
  telemetrySamples = null,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isAvailable = Boolean(hasData && (restingBpm != null || currentBpm != null))

  const displayBpm = isAvailable ? (currentBpm || restingBpm || 70) : null
  const zoneConfig = getHeartZone(displayBpm || 70)
  const displayZoneLabel = status === 'resting' && isFa ? 'استراحت بهینه' : zoneConfig.labelFa

  const insightText = useMemo(() => {
    if (!isAvailable) {
      return isFa
        ? 'پایش ۲۴ ساعته ضربان قلب از طریق سنسورهای بیومتریک'
        : '24-hour heart rate monitoring via biometric sensors'
    }
    if (restingBpm != null && restingBpm <= 60) {
      return isFa
        ? 'ضربان استراحت بهینه؛ کارایی قلبی-عروقی و ریکاوری مطلوب'
        : 'Optimal resting heart rate; great cardiovascular efficiency'
    }
    if (restingBpm != null && restingBpm <= 75) {
      return isFa
        ? 'ضربان قلب در محدوده نرمال و پایدار فیزیولوژیک'
        : 'Heart rate in steady, normal physiological range'
    }
    return isFa
      ? 'ضربان بالاتر از حد نرمال؛ هیدراتاسیون و تنفس آرام پیشنهاد می‌شود'
      : 'Elevated heart rate; hydration and calm breathing recommended'
  }, [isAvailable, restingBpm, isFa])

  return (
    <div
      className="card pink"
      data-tone="pink"
      onClick={onClick}
      style={{
        padding: '16px',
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
          <CardIcon name="heart" tone="pink" size="md" />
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
              {isFa ? 'ضربان قلب و سلامت عروق' : 'Heart Rate & Cardio Vitals'}
            </h3>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isAvailable
                ? (isFa
                    ? `نبض لحظه‌ای: ${toPersianDigits(displayBpm)} BPM · پایش ۲۴ ساعته`
                    : `Live pulse: ${displayBpm} BPM · 24h telemetry`)
                : (isFa ? 'هنوز ضربانی ثبت نشده است' : 'No heart rate recorded today')}
            </div>
          </div>
        </div>

        {/* View Details Chevron Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            if (onClick) onClick()
          }}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title={isFa ? 'مشاهده جزئیات ضربان قلب' : 'View heart rate details'}
          aria-label={isFa ? 'مشاهده جزئیات ضربان قلب' : 'View heart rate details'}
        >
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Primary Metric & 3D Pulse Visual Row */}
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
              {isAvailable && displayBpm != null ? toPersianDigits(displayBpm) : '--'}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              BPM {isFa ? 'نبض لحظه‌ای' : 'Live'}
            </span>
            {isAvailable && (
              <span
                className="text-[11px] font-bold px-2 py-0.5 rounded-lg border ms-1"
                style={{
                  color: zoneConfig.tone,
                  backgroundColor: `${zoneConfig.tone}15`,
                  borderColor: `${zoneConfig.tone}30`,
                }}
              >
                {displayZoneLabel}
              </span>
            )}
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

        <HeartPulse3dSvg
          bpm={isAvailable ? displayBpm : null}
          size={86}
          label={isFa ? 'زنده' : 'Live'}
        />
      </div>

      {/* 3. Standard 3-Column Sub-metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 8,
          paddingTop: 10,
          borderTop: '1px solid var(--border)',
          textAlign: 'center',
        }}
      >
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'ضربان استراحت' : 'Resting'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {isAvailable && restingBpm != null ? `${toPersianDigits(restingBpm)} bpm` : '--'}
          </span>
        </div>

        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'دامنه امروز' : 'Today Range'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {isAvailable && minBpm != null && maxBpm != null
              ? `${toPersianDigits(minBpm)} - ${toPersianDigits(maxBpm)}`
              : '--'}
          </span>
        </div>

        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'شاخص HRV' : 'HRV (RMSSD)'}
          </span>
          <span
            style={{
              fontSize: 12,
              fontWeight: 800,
              color: '#8B5CF6',
              textOverflow: 'ellipsis',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              display: 'block',
            }}
          >
            {isAvailable && hrvMs != null ? `${toPersianDigits(hrvMs)} ms` : '--'}
          </span>
        </div>
      </div>
    </div>
  )
}
