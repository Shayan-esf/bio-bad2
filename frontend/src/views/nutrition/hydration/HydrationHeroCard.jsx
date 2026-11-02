import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import WaterGlass3dSvg from '@domains/today/features/water-tracker/WaterGlass3dSvg.jsx'
import { formatWaterVolume } from '@domains/nutrition/lib/hydration/hydration-model.js'

// The one big number of the screen: how much was drunk, how far it is from the goal, and whether
// the workout bonus is part of it.
export function HydrationHeroCard({ hyd, intraTotal, selectedIso, today, isFa }) {
  const statusColor = hyd.isMet
    ? 'var(--green)'
    : hyd.isDeficit
      ? 'var(--amber)'
      : 'var(--blue)'

  const statusLabel = hyd.isMet
    ? (isFa ? 'هدف تکمیل شد 🎉' : 'Goal Achieved')
    : hyd.isDeficit
      ? (isFa ? 'کسری آب روزانه ⚠️' : 'Hydration Deficit')
      : (isFa ? 'در مسیر آبرسانی ✦' : 'Hydrating')

  return (
    <div
      className="card blue"
      style={{
        padding: '18px 20px',
        marginBottom: 20,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
            {selectedIso === today ? (isFa ? 'مصرف آب امروز' : 'Today Water Intake') : (isFa ? 'مصرف آب این روز' : 'Day Water Intake')}
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
            <span style={{ fontSize: 36, fontWeight: 900, color: '#0284C7', letterSpacing: '-0.03em' }}>
              {toPersianDigits(hyd.total)}
            </span>
            <span style={{ fontSize: 16, fontWeight: 700, color: '#0284C7' }}>ml</span>
            <span className="muted small" style={{ fontSize: 12, marginInlineStart: 6 }}>
              ({toPersianDigits(hyd.pct)}٪)
            </span>
          </div>

          {/* Status Pill */}
          <div style={{ marginTop: 8 }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '3px 10px',
                borderRadius: 999,
                background: `color-mix(in srgb, ${statusColor} 14%, transparent)`,
                color: statusColor,
                border: `1px solid color-mix(in srgb, ${statusColor} 30%, transparent)`,
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              <span>{statusLabel}</span>
            </span>
          </div>
        </div>

        <WaterGlass3dSvg size={106} fillPct={hyd.pct} />
      </div>

      {/* Progress bar towards daily goal */}
      <div style={{ marginBottom: 14 }}>
        <div
          style={{
            height: 6,
            borderRadius: 99,
            background: 'var(--surface-3)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${Math.min(100, hyd.pct)}%`,
              background: hyd.isMet
                ? 'linear-gradient(90deg, #059669, #10B981)'
                : 'linear-gradient(90deg, #0284C7, #38BDF8)',
              borderRadius: 99,
              transition: 'width 0.4s ease',
            }}
          />
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 6,
            fontSize: 11,
          }}
        >
          <span className="muted">
            {hyd.isMet
              ? (isFa ? 'هدف روزانه به طور کامل تکمیل شد ✦' : 'Daily goal completed ✦')
              : (isFa
                  ? `${toPersianDigits(hyd.deficitMl)} میلی‌لیتر تا هدف روزانه`
                  : `${hyd.deficitMl} ml left to goal`)}
          </span>
          <span style={{ fontWeight: 700, color: 'var(--label)' }}>
            {isFa ? `هدف: ${toPersianDigits(hyd.target)} ml` : `Goal: ${hyd.target}ml`}
          </span>
        </div>
      </div>

      {/* Target and Remaining Info Badges */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 11.5 }}>
        <div
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
          }}
        >
          <Icon name="drop" style={{ fontSize: 12, color: '#0284C7' }} />
          <span className="muted">{isFa ? 'کل حجم:' : 'Total:'}</span>
          <span style={{ fontWeight: 700, color: 'var(--label)' }}>{formatWaterVolume(hyd.total, isFa)}</span>
        </div>

        {intraTotal > 0 && (
          <div
            style={{
              padding: '6px 10px',
              borderRadius: 8,
              background: 'rgba(20, 184, 166, 0.08)',
              border: '1px solid rgba(20, 184, 166, 0.25)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              color: 'var(--teal)',
            }}
          >
            <Icon name="dumbbell" style={{ fontSize: 12 }} />
            <span>{isFa ? `حین تمرین: ${toPersianDigits(intraTotal)} ml` : `Intra: ${intraTotal}ml`}</span>
          </div>
        )}

        {hyd.hasWorkout && intraTotal === 0 && (
          <div
            style={{
              padding: '6px 10px',
              borderRadius: 8,
              background: 'rgba(2, 132, 199, 0.08)',
              border: '1px solid rgba(2, 132, 199, 0.25)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              color: '#0284C7',
            }}
          >
            <Icon name="sparkles" style={{ fontSize: 12 }} />
            <span>{isFa ? 'شامل ۵۰۰ml بانس تمرین' : 'Includes +500ml workout bonus'}</span>
          </div>
        )}
      </div>
    </div>
  )
}
