import { useMemo, useState } from 'react'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, useLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { HealthCardShell, HealthCardHeader } from './HealthCardPrimitives.jsx'
import { dateBefore } from '../lib/readiness/readiness-pillars.js'

/**
 * Interactive RTL HRV trend & recovery baseline card mirroring Flutter's _HrvCurveCard.
 * Reads strictly from real dated dailySummaries.hrvRmssd entries (never fabricates curves).
 */
export default function HealthScoreRecoveryHrvCard({ S, iso }) {
  useLang()
  const points = useMemo(() => {
    const rows = S?.healthMetrics?.dailySummaries || {}
    const out = []
    for (let i = 13; i >= 0; i--) {
      const date = dateBefore(iso, i)
      const hrv = rows[date]?.hrvRmssd
      if (hrv != null && Number.isFinite(Number(hrv)) && Number(hrv) > 0) {
        out.push({ date, value: Math.round(Number(hrv)), rhr: rows[date]?.restingHeartRate ?? null })
      }
    }
    return out
  }, [S, iso])

  const peakIdx = useMemo(() => {
    if (!points.length) return 0
    let best = 0
    for (let i = 1; i < points.length; i++) {
      if (points[i].value > points[best].value) best = i
    }
    return best
  }, [points])

  const [selected, setSelected] = useState(null)
  const activeIdx = Math.min(selected ?? peakIdx, Math.max(0, points.length - 1))
  const activePt = points[activeIdx]
  const baseline = points.length >= 3
    ? Math.round(points.reduce((s, p) => s + p.value, 0) / points.length)
    : null
  const diffFromBase = activePt && baseline != null ? activePt.value - baseline : null

  const w = 300
  const h = 104
  const padT = 10
  const padB = 18
  const vals = points.map(p => p.value)
  const low = vals.length ? Math.min(...vals) - 5 : 40
  const high = vals.length ? Math.max(...vals) + 5 : 80
  const span = Math.max(1, high - low)

  // RTL orientation: newest reading sits on the left, oldest on the right
  const coords = points.map((p, i) => ({
    x: points.length <= 1 ? w / 2 : w - (i / (points.length - 1)) * w,
    y: h - padB - ((p.value - low) / span) * (h - padT - padB),
  }))
  const lineD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
  const areaD = coords.length
    ? `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${h - padB} L ${coords[0].x.toFixed(1)} ${h - padB} Z`
    : ''
  const activeCoord = coords[activeIdx]

  return (
    <HealthCardShell variant="scores" toneClass="blue" className="rscore-card">
      <HealthCardHeader
        title={t('Heart rate variability (HRV)')}
        subtitle={baseline != null ? t('Baseline: {0} ms', fmtNum(baseline)) : t('Recent recorded days')}
        icon="heartPulse"
        showOpen={false}
      />

      {points.length < 2 ? (
        <p className="m-0 mt-3 text-xs leading-relaxed text-[var(--rscore-muted)]">
          {t('At least two recorded HRV readings are required to plot the curve.')}
        </p>
      ) : (
        <div className="mt-3">
          <div className="flex items-end justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <strong className="text-[24px] font-black tabular-nums text-[var(--rscore-ink)]">
                {fmtNum(activePt.value)}
              </strong>
              <span className="text-[10.5px] font-semibold text-[var(--rscore-muted)]">
                {t('ms')}
              </span>
            </div>
            <span className="text-[10.5px] font-bold text-[var(--rscore-muted)] tabular-nums">
              {activePt.date.slice(5)}
            </span>
          </div>

          <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[112px] mt-2 overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="hrv-curve-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#41B0F1" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#41B0F1" stopOpacity="0.01" />
              </linearGradient>
            </defs>
            {baseline != null && (
              <line
                x1="0"
                x2={w}
                y1={h - padB - ((baseline - low) / span) * (h - padT - padB)}
                y2={h - padB - ((baseline - low) / span) * (h - padT - padB)}
                stroke="var(--rscore-muted)"
                strokeOpacity="0.28"
                strokeDasharray="3 4"
                strokeWidth="1"
              />
            )}
            <path d={areaD} fill="url(#hrv-curve-fill)" />
            <path d={lineD} fill="none" stroke="#41B0F1" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round" />
            {activeCoord && (
              <>
                <line
                  x1={activeCoord.x}
                  x2={activeCoord.x}
                  y1={padT}
                  y2={h - padB}
                  stroke="var(--rscore-ink)"
                  strokeOpacity="0.16"
                  strokeWidth="1"
                />
                <circle cx={activeCoord.x} cy={activeCoord.y} r="9" fill="#41B0F1" fillOpacity="0.18" />
                <circle cx={activeCoord.x} cy={activeCoord.y} r="6" fill="var(--rscore-dot-ring, #fff)" />
                <circle cx={activeCoord.x} cy={activeCoord.y} r="4" fill="#41B0F1" />
              </>
            )}
          </svg>

          {/* Interactive day selector dots */}
          <div className="flex items-center justify-between gap-1 -mt-3">
            {points.map((p, i) => (
              <button
                key={p.date}
                type="button"
                className="flex-1 h-6 border-0 bg-transparent cursor-pointer flex items-center justify-center p-0"
                onClick={() => setSelected(i)}
                aria-label={`${p.date}: ${p.value} ms`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full transition-transform"
                  style={{
                    backgroundColor: i === activeIdx ? '#41B0F1' : 'var(--rscore-track)',
                    transform: i === activeIdx ? 'scale(1.35)' : 'scale(1)',
                  }}
                />
              </button>
            ))}
          </div>

          <div
            className="flex items-start gap-2.5 rounded-[16px] p-3 mt-2.5"
            style={{
              backgroundColor:
                diffFromBase != null && diffFromBase >= 0
                  ? 'rgba(15, 159, 122, 0.08)'
                  : 'rgba(217, 119, 6, 0.08)',
            }}
          >
            <Icon
              name={diffFromBase != null && diffFromBase >= 0 ? 'trendingUp' : 'trendingDown'}
              size={15}
              style={{
                color: diffFromBase != null && diffFromBase >= 0 ? '#0F9F7A' : '#D97706',
                flexShrink: 0,
                marginTop: 2,
              }}
            />
            <p className="m-0 text-[11px] leading-[1.8] font-semibold text-[var(--rscore-ink)]">
              {diffFromBase == null
                ? t('Record more days to compare against baseline.')
                : diffFromBase >= 0
                  ? t('HRV is {0} ms above your baseline — a positive recovery sign.', fmtNum(diffFromBase))
                  : t('HRV is {0} ms below baseline; prioritize sleep and lighter strain.', fmtNum(Math.abs(diffFromBase)))}
            </p>
          </div>
        </div>
      )}
    </HealthCardShell>
  )
}
