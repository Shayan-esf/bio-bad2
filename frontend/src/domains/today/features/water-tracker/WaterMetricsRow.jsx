import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  formatWaterVolume,
} from '../../../nutrition/lib/hydration/hydration-model.js'
import Icon from '@shared/ui/Icon.jsx'
import WaterGlass3dSvg from './WaterGlass3dSvg.jsx'

export default function WaterMetricsRow({
  isFa,
  hyd,
  intraTotal,
  avgLiters,
  timeframeLabel,
}) {
  return (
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
        {/* Main Volume Metric */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
          <span style={{ fontSize: 30, fontWeight: 900, color: '#0284C7', letterSpacing: '-0.03em' }}>
            {toPersianDigits(hyd.total)}
          </span>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#0284C7', opacity: 0.85 }}>
            ml
          </span>
          <span className="muted small" style={{ fontSize: 11, marginInlineStart: 6 }}>
            {isFa
              ? (hyd.isMet ? 'هدف تکمیل شد 🎉' : `(${toPersianDigits(hyd.pct)}٪)`)
              : `(${hyd.pct}%)`}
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
              width: `${Math.min(100, hyd.pct)}%`,
              background: hyd.isMet
                ? 'linear-gradient(90deg, #059669, #10B981)'
                : 'linear-gradient(90deg, #0284C7, #38BDF8)',
              borderRadius: 99,
              transition: 'width 0.3s ease',
            }}
          />
        </div>

        {/* Key Quick Badges: Deficit / Target & Workout bonus */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {avgLiters != null && (
            <div
              style={{
                padding: '4px 8px',
                borderRadius: 8,
                background: 'rgba(2, 132, 199, 0.08)',
                border: '1px solid rgba(2, 132, 199, 0.25)',
                fontSize: 10.5,
                fontWeight: 700,
                color: '#0284C7',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Icon name="chart" style={{ fontSize: 11 }} />
              <span>
                {isFa
                  ? `میانگین ${timeframeLabel || 'دوره'}: ${toPersianDigits(avgLiters)}L`
                  : `${timeframeLabel || 'Range'} avg: ${avgLiters}L`}
              </span>
            </div>
          )}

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
            <Icon name="drop" style={{ fontSize: 11, color: '#0284C7' }} />
            <span>
              {hyd.isMet
                ? (isFa ? 'هیدراتاسیون ایده‌آل' : 'Optimal Hydration')
                : (isFa ? `${toPersianDigits(hyd.deficitMl)} ml تا تکمیل` : `${hyd.deficitMl}ml left`)}
            </span>
          </div>

          {intraTotal > 0 ? (
            <div
              style={{
                padding: '4px 8px',
                borderRadius: 8,
                background: 'rgba(20, 184, 166, 0.08)',
                border: '1px solid rgba(20, 184, 166, 0.25)',
                fontSize: 10.5,
                fontWeight: 700,
                color: 'var(--teal)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Icon name="dumbbell" style={{ fontSize: 11 }} />
              <span>
                {isFa ? `حین تمرین: ${toPersianDigits(intraTotal)} ml` : `Intra: ${intraTotal}ml`}
              </span>
            </div>
          ) : hyd.hasWorkout ? (
            <div
              style={{
                padding: '4px 8px',
                borderRadius: 8,
                background: 'rgba(2, 132, 199, 0.08)',
                border: '1px solid rgba(2, 132, 199, 0.25)',
                fontSize: 10.5,
                fontWeight: 700,
                color: '#0284C7',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Icon name="sparkles" style={{ fontSize: 11 }} />
              <span>{isFa ? '+۵۰۰ml بانس تمرین' : '+500ml workout bonus'}</span>
            </div>
          ) : (
            <div
              style={{
                padding: '4px 8px',
                borderRadius: 8,
                background: hyd.isMet ? 'rgba(16, 185, 129, 0.08)' : 'rgba(2, 132, 199, 0.08)',
                border: `1px solid ${hyd.isMet ? '#059669' : '#0284C7'}33`,
                fontSize: 10.5,
                fontWeight: 700,
                color: hyd.isMet ? '#059669' : '#0284C7',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Icon name={hyd.isMet ? 'check' : 'drop'} style={{ fontSize: 11 }} />
              <span>{formatWaterVolume(hyd.total, isFa)}</span>
            </div>
          )}
        </div>
      </div>

      {/* 3D Animated Water Glass Component */}
      <WaterGlass3dSvg size={86} fillPct={hyd.pct} />
    </div>
  )
}