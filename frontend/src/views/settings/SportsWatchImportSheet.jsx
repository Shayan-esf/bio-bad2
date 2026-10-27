import React from 'react'
import Icon from '../../components/ui/Icon.jsx'
import { Button } from '../../components/ui/controls.jsx'
import { getPersianDate, toPersianDigits } from '../../lib/i18n/persian-date.js'
import { t } from '../../lib/i18n/i18n.js'
import { useStore } from '../../store/core/useStore.js'

const MFG_COLORS = {
  Garmin: { bg: 'color-mix(in srgb, #007cc3 18%, var(--surface-2))', border: '#007cc3', text: '#00a3ff' },
  Polar: { bg: 'color-mix(in srgb, #e31b23 18%, var(--surface-2))', border: '#e31b23', text: '#ff4d55' },
  Coros: { bg: 'color-mix(in srgb, #ff6f00 18%, var(--surface-2))', border: '#ff6f00', text: '#ffa040' },
  Suunto: { bg: 'color-mix(in srgb, #e62837 18%, var(--surface-2))', border: '#e62837', text: '#ff5c6a' },
  'Sports Watch': { bg: 'color-mix(in srgb, var(--teal) 18%, var(--surface-2))', border: 'var(--teal)', text: 'var(--teal)' }
}

const SPORT_ICONS = {
  running: 'figureRun',
  cycling: 'bike',
  walking: 'figureRun',
  swimming: 'swim',
  cardio: 'activity',
  generic: 'activity'
}

function formatDuration(sec = 0) {
  const m = Math.floor(sec / 60)
  const s = Math.round(sec % 60)
  if (m < 60) return `${m}:${String(s).padStart(2, '0')}`
  const h = Math.floor(m / 60)
  const remM = m % 60
  return `${h}:${String(remM).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function SportsWatchImportSheet({ session, close, onConfirm }) {
  const S = useStore(s => s.S)
  const lang = S?.lang || 'fa'

  const mfg = session?.manufacturer || 'Sports Watch'
  const brand = MFG_COLORS[mfg] || MFG_COLORS['Sports Watch']
  const sportIcon = SPORT_ICONS[session?.sport] || 'activity'

  const dateObj = new Date(session?.startTime || Date.now())
  const pDate = getPersianDate(dateObj)
  const timeStr = dateObj.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })

  const distKm = session?.distanceMeters ? (session.distanceMeters / 1000).toFixed(2) : null
  const durationFormatted = formatDuration(session?.durationSeconds || 0)

  return (
    <div style={{ padding: '4px 0 16px', textAlign: 'start' }} dir={lang === 'fa' ? 'rtl' : 'ltr'}>
      {/* Header with Manufacturer and Sport Badges */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: brand.bg,
              border: `1.5px solid ${brand.border}`,
              color: brand.text,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name={sportIcon} size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 6,
                  background: brand.border,
                  color: '#fff',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em'
                }}
              >
                {mfg}
              </span>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                {session?.sportLabelFa || session?.sport}
              </h3>
            </div>
            <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 4 }}>
              {lang === 'fa'
                ? `${pDate.dayName}، ${pDate.day} ${pDate.monthName} ${pDate.year} · ساعت ${timeStr}`
                : `${dateObj.toLocaleDateString()} at ${dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 10,
          marginBottom: 16,
        }}
      >
        {/* Duration */}
        <div
          style={{
            background: 'var(--surface-2)',
            padding: '12px 14px',
            borderRadius: 12,
            border: '1px solid color-mix(in srgb, var(--label-3) 20%, transparent)'
          }}
        >
          <div style={{ fontSize: 11, color: 'var(--label-2)', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Icon name="clock" size={14} />
            <span>{lang === 'fa' ? 'مدت زمان' : t('Duration')}</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4, color: 'var(--label)' }}>
            {durationFormatted}
            <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--label-2)', marginInlineStart: 4 }}>
              {lang === 'fa' ? 'دقیقه' : 'min'}
            </span>
          </div>
        </div>

        {/* Distance */}
        <div
          style={{
            background: 'var(--surface-2)',
            padding: '12px 14px',
            borderRadius: 12,
            border: '1px solid color-mix(in srgb, var(--label-3) 20%, transparent)'
          }}
        >
          <div style={{ fontSize: 11, color: 'var(--label-2)', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Icon name="target" size={14} />
            <span>{lang === 'fa' ? 'مسافت' : t('Distance')}</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4, color: 'var(--label)' }}>
            {distKm || '—'}
            <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--label-2)', marginInlineStart: 4 }}>
              {lang === 'fa' ? 'کیلومتر' : 'km'}
            </span>
          </div>
        </div>

        {/* Heart Rate */}
        <div
          style={{
            background: 'var(--surface-2)',
            padding: '12px 14px',
            borderRadius: 12,
            border: '1px solid color-mix(in srgb, var(--label-3) 20%, transparent)'
          }}
        >
          <div style={{ fontSize: 11, color: 'var(--red)', display: 'flex', alignItems: 'center', gap: 5 }}>
            <Icon name="heart" size={14} />
            <span>{lang === 'fa' ? 'ضربان قلب (میانگین)' : t('Heart Rate')}</span>
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4, color: 'var(--label)' }}>
            {session?.avgHeartRate || '—'}
            <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--label-2)', marginInlineStart: 4 }}>
              bpm
            </span>
            {session?.maxHeartRate && (
              <span style={{ fontSize: 11, color: 'var(--label-3)', marginInlineStart: 6 }}>
                (حداکثر {session.maxHeartRate})
              </span>
            )}
          </div>
        </div>

        {/* Power / Calories */}
        {session?.hasPower ? (
          <div
            style={{
              background: 'var(--surface-2)',
              padding: '12px 14px',
              borderRadius: 12,
              border: '1px solid color-mix(in srgb, var(--label-3) 20%, transparent)'
            }}
          >
            <div style={{ fontSize: 11, color: 'var(--yellow)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Icon name="bolt" size={14} />
              <span>{lang === 'fa' ? 'توان مکانیکی (Watts)' : t('Power')}</span>
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4, color: 'var(--label)' }}>
              {session?.avgPower || '—'}
              <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--label-2)', marginInlineStart: 4 }}>
                W
              </span>
              {session?.maxPower && (
                <span style={{ fontSize: 11, color: 'var(--label-3)', marginInlineStart: 6 }}>
                  (حداکثر {session.maxPower}W)
                </span>
              )}
            </div>
          </div>
        ) : (
          <div
            style={{
              background: 'var(--surface-2)',
              padding: '12px 14px',
              borderRadius: 12,
              border: '1px solid color-mix(in srgb, var(--label-3) 20%, transparent)'
            }}
          >
            <div style={{ fontSize: 11, color: 'var(--acc)', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Icon name="flame" size={14} />
              <span>{lang === 'fa' ? 'کالری مصرفی' : t('Calories')}</span>
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4, color: 'var(--label)' }}>
              {session?.calories || '—'}
              <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--label-2)', marginInlineStart: 4 }}>
                kcal
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Telemetry Summary Banner */}
      <div
        style={{
          background: 'color-mix(in srgb, var(--teal) 10%, var(--surface-2))',
          border: '1px solid color-mix(in srgb, var(--teal) 30%, transparent)',
          borderRadius: 12,
          padding: '10px 14px',
          marginBottom: 16,
          fontSize: 12,
          lineHeight: 1.6,
          color: 'var(--label-2)'
        }}
      >
        <div style={{ fontWeight: 600, color: 'var(--teal)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
          <Icon name="activity" size={15} />
          <span>{lang === 'fa' ? 'داده‌های تله‌متری با تفکیک ثانیه‌ای' : 'Per-second telemetry data'}</span>
        </div>
        <div>
          {lang === 'fa'
            ? `این فایل شامل ${session?.samplesCount?.toLocaleString('fa-IR') || '۰'} نقطه ثبت‌شده با ضربان قلب، سرعت، توان و مختصات است و به عنوان یک تمرین در بیوپاد ثبت خواهد شد.`
            : `This file contains ${session?.samplesCount || 0} recorded points with HR, power, and pace, and will be imported into BioPad.`}
        </div>
      </div>

      {/* Buttons */}
      <Button variant="primary" onClick={onConfirm} style={{ width: '100%', marginBottom: 8 }}>
        {lang === 'fa' ? 'درون‌ریزی تمرین در بیوپاد' : t('Import Workout')}
      </Button>
      <Button variant="ghost" onClick={close} style={{ width: '100%', color: 'var(--label-2)' }}>
        {lang === 'fa' ? 'انصراف' : t('Cancel')}
      </Button>
    </div>
  )
}
