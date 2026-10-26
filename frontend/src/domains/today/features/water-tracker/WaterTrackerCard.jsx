import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { todayISO } from '../../../../lib/i18n/format.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import {
  hydrationOf,
  withWaterLogged,
  withWaterUndo,
  formatWaterVolume,
  intraWorkoutWaterTotal,
} from '../../../../lib/hydration/hydration-model.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import WaterGlass3dSvg from './WaterGlass3dSvg.jsx'

export default function WaterTrackerCard({
  S,
  today = todayISO(),
  avgLiters,
  timeframeLabel,
  className = 'card blue',
  style = {},
}) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const hyd = useMemo(() => hydrationOf(S, today), [S, today])
  const intraTotal = useMemo(() => intraWorkoutWaterTotal(S, today), [S, today])

  // Quick Add Preset
  const handleQuickAdd = (e, amount, type, label) => {
    e.stopPropagation()
    update(draft => {
      const next = withWaterLogged(draft, today, amount, type)
      draft.hydration = next.hydration
    }, false)

    toast(
      isFa
        ? `${label} ثبت شد (+${toPersianDigits(amount)} میلی‌لیتر)`
        : `Added ${label} (+${amount}ml)`
    )
  }

  return (
    <div
      className={className}
      onClick={() => nav('/hydration')}
      style={{
        padding: '16px',
        marginBottom: 16,
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
        ...style,
      }}
    >
      {/* 1. Standardized Header Row */}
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
          <CardIcon name="drop" tone="blue" size="md" />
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
                {isFa ? 'مصرف آب و هیدراتاسیون' : 'Water & Hydration'}
              </h3>
            </div>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isFa
                ? `${toPersianDigits(hyd.total)} از ${toPersianDigits(hyd.target)} میلی‌لیتر هدف روزانه`
                : `${hyd.total} / ${hyd.target} ml daily goal`}
              {avgLiters != null && (
                <span style={{ opacity: 0.85, marginInlineStart: 6 }}>
                  {isFa ? `• میانگین دوره: ${toPersianDigits(avgLiters)}L` : `• Period avg: ${avgLiters}L`}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Standard Icon Details Button */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            nav('/hydration')
          }}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title={isFa ? 'مشاهده جزئیات هیدراتاسیون' : 'View hydration details'}
          aria-label="View hydration details"
        >
          <Icon name={isFa ? 'chevronRight' : 'chevronRight'} style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Focused Metrics & 3D Animated Water Glass Row */}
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

      {/* 3. Streamlined Quick Add Presets (3-column grid matching Caffeine) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
        <button
          type="button"
          onClick={e => handleQuickAdd(e, 250, 'glass', isFa ? 'یک لیوان آب' : 'Glass of water')}
          style={{
            padding: '7px 4px',
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
            borderRadius: 10,
            fontSize: 11,
            fontWeight: 700,
            color: 'var(--label)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            transition: 'background 0.15s ease',
          }}
        >
          <Icon name="cup" style={{ fontSize: 13, color: '#0284C7' }} />
          <span>{isFa ? 'لیوان' : 'Glass'}</span>
          <span style={{ fontSize: 9.5, opacity: 0.75 }}>+۲۵۰</span>
        </button>

        <button
          type="button"
          onClick={e => handleQuickAdd(e, 500, 'bottle', isFa ? 'بطری آب' : 'Bottle of water')}
          style={{
            padding: '7px 4px',
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
            borderRadius: 10,
            fontSize: 11,
            fontWeight: 700,
            color: 'var(--label)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            transition: 'background 0.15s ease',
          }}
        >
          <Icon name="drop" style={{ fontSize: 13, color: '#0284C7' }} />
          <span>{isFa ? 'بطری' : 'Bottle'}</span>
          <span style={{ fontSize: 9.5, opacity: 0.75 }}>+۵۰۰</span>
        </button>

        <button
          type="button"
          onClick={e => handleQuickAdd(e, 750, 'shaker', isFa ? 'شیکر آب' : 'Shaker of water')}
          style={{
            padding: '7px 4px',
            background: 'rgba(2, 132, 199, 0.08)',
            border: '1px solid rgba(2, 132, 199, 0.25)',
            borderRadius: 10,
            fontSize: 11,
            fontWeight: 700,
            color: '#0284C7',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            transition: 'background 0.15s ease',
          }}
        >
          <Icon name="dumbbell" style={{ fontSize: 13 }} />
          <span>{isFa ? 'شیکر' : 'Shaker'}</span>
          <span style={{ fontSize: 9.5, opacity: 0.85 }}>+۷۵۰</span>
        </button>
      </div>
    </div>
  )
}
