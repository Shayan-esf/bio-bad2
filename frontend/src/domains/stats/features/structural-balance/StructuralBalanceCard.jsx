import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { TEMPLATES, DEFAULT_TEMPLATE_ID } from '../../../../lib/progression/structuralBalanceTemplates.js'
import { computeBalance } from '../../../../lib/progression/structuralBalance.js'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'
import { t, getLang, baseLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'

export default function StructuralBalanceCard({ S, nav }) {
  const isFa = baseLang(getLang()) === 'fa'
  const templateId = Object.prototype.hasOwnProperty.call(TEMPLATES, S?.balanceTemplate) ? S.balanceTemplate : DEFAULT_TEMPLATE_ID
  const template = TEMPLATES[templateId]
  const results = useMemo(() => computeBalance(S, template), [S, template])

  const scoredResults = results.filter(r => r.status !== 'no-data')
  const hasData = scoredResults.length > 0
  const balancedCount = results.filter(r => r.status === 'balanced').length
  const borderlineCount = results.filter(r => r.status === 'borderline').length
  const weakCount = results.filter(r => r.status === 'weak').length

  const score = hasData
    ? Math.round(((balancedCount * 100 + borderlineCount * 70 + weakCount * 35) / (scoredResults.length * 100)) * 100)
    : null

  const displayLifts = template.roles.slice(0, 4).map(role => {
    const r = results.find(res => res.roleId === role.id)
    const roleLabel = t(role.label).replace(/\s*\(anchor\)|\s*\(پایه\)/i, '')
    const isScored = r && r.status !== 'no-data'
    const pct = isScored ? Math.round(r.actualPct) : 0
    const target = r ? r.targetPct : role.targetPct
    const color = !isScored
      ? 'var(--surface-3)'
      : r.status === 'balanced'
      ? '#10B981'
      : r.status === 'borderline'
      ? '#F59E0B'
      : '#EF4444'
    const glowColor = !isScored
      ? 'transparent'
      : r.status === 'balanced'
      ? 'rgba(16, 185, 129, 0.45)'
      : r.status === 'borderline'
      ? 'rgba(245, 158, 11, 0.45)'
      : 'rgba(239, 68, 68, 0.45)'
    return { name: roleLabel, pct, target, status: r?.status || 'no-data', color, glowColor, isScored }
  })

  return (
    <div
      className="card card-stress card-spec"
      {...tappable(() => nav('/structural-balance'))}
      style={{
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.15s ease',
      }}
      onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.99)' }}
      onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
    >
      {/* 1. Header Row matching Today & Spec cards */}
      <div className="card-spec-header">
        <div className="card-spec-header-right">
          <CardIcon name="gauge" tone="blue" size="md" />
          <div style={{ minWidth: 0 }}>
            <h2 className="card-spec-title" style={{ margin: 0 }}>
              {isFa ? 'تعادل ساختاری عضلات' : t('Structural balance')}
            </h2>
            <div className="card-spec-sub">
              {isFa ? 'ارزیابی توازن قدرت و هارمونی لیفت‌های اصلی' : t('See which lift is holding back the rest.')}
            </div>
          </div>
        </div>
        <button
          className="card-circle-open-btn"
          onClick={e => { e.stopPropagation(); nav('/structural-balance') }}
          aria-label={t('Open')}
          type="button"
          title={isFa ? 'باز کردن صفحه تعادل ساختاری' : t('Open')}
        >
          <span className="sr-only">{t('Open')}</span>
          <Icon name="chevronRight" />
        </button>
      </div>

      {/* 2. Hero Score Metric & Badge Row */}
      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val" style={{ color: hasData ? 'var(--label)' : 'var(--label-3)' }}>
          <span style={{ fontSize: 26, fontWeight: 900, letterSpacing: '-0.03em' }}>
            {hasData ? (isFa ? toPersianDigits(score) : score) : '–'}
          </span>
          <span className="card-spec-metric-max" style={{ fontSize: 13, color: 'var(--label-3)', marginInlineStart: 4 }}>
            / {isFa ? '۱۰۰' : '100'}
          </span>
        </div>
        <div
          className={`card-spec-badge ${!hasData ? 'quiet' : score >= 80 ? 'green' : score >= 50 ? 'yellow' : 'red'}`}
          style={!hasData ? { background: 'var(--surface-2)', color: 'var(--label-2)' } : undefined}
        >
          <span className="card-spec-dot" style={!hasData ? { background: 'var(--label-3)' } : undefined} />
          {!hasData
            ? (isFa ? 'بدون رکورد' : t('No data'))
            : score >= 80
            ? (isFa ? 'وضعیت متعادل' : t('Balanced'))
            : score >= 50
            ? (isFa ? 'وضعیت مرزی' : t('Borderline'))
            : (isFa ? 'نیازمند تقویت' : t('Needs focus'))}
        </div>
      </div>
      <div className="card-spec-metric-desc" style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.45 }}>
        {!hasData
          ? (isFa ? 'رکوردی برای حرکات این سیستم ثبت نشده؛ برای ارزیابی، تمرینات خود را ثبت کنید.' : t('Compare your lifts against a published ratio table to find the weak link.'))
          : isFa
          ? `${toPersianDigits(balancedCount)} از ${toPersianDigits(results.length)} حرکت در وضعیت متعادل قرار دارند.`
          : `${balancedCount} of ${results.length} lifts balanced against target ratios.`}
      </div>

      {/* 3. Lift Ratio Comparison Progress Bars */}
      <div className="card-spec-chart card-struct-chart" style={{ padding: '14px 16px', borderRadius: 18 }}>
        <div className="struct-bars-preview" style={{ gap: 12 }}>
          {displayLifts.map((lift, i) => {
            const fillRatio = lift.target ? Math.min(100, Math.round((lift.pct / lift.target) * 100)) : 0
            return (
              <div key={i} className="struct-bar-row" style={{ gap: 6 }}>
                <div className="struct-bar-meta">
                  <span className="struct-bar-name" style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
                    {lift.name}
                  </span>
                  <span className="struct-bar-target" style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)' }}>
                    {lift.isScored ? `${isFa ? toPersianDigits(lift.pct) : lift.pct}%` : '–'}
                    <span className="dim" style={{ fontSize: 11, fontWeight: 500, color: 'var(--label-3)', marginInlineStart: 4 }}>
                      / {isFa ? toPersianDigits(lift.target) : lift.target}%
                    </span>
                  </span>
                </div>
                <div
                  className="struct-bar-track"
                  style={{
                    height: 8,
                    borderRadius: 99,
                    backgroundColor: 'rgba(125, 125, 125, 0.12)',
                    padding: '1px',
                    position: 'relative',
                  }}
                >
                  <motion.div
                    className="struct-bar-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${fillRatio}%` }}
                    transition={{ duration: 0.7, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      height: '100%',
                      borderRadius: 99,
                      background: lift.color,
                      boxShadow: lift.isScored ? `0 0 8px ${lift.glowColor}` : 'none',
                    }}
                  />
                  <div
                    className="struct-bar-target-marker"
                    style={{
                      left: '100%',
                      top: -2,
                      bottom: -2,
                      width: 2.5,
                      borderRadius: 2,
                      backgroundColor: 'var(--label-2)',
                      opacity: 0.8,
                    }}
                    title={`${isFa ? 'هدف نسبت:' : 'Target:'} ${lift.target}%`}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 4. Bottom AI Insight Box */}
      <div className="card-spec-insight" style={{ padding: '10px 14px', borderRadius: 14 }}>
        <Icon name="sparkles" style={{ fontSize: 14, flexShrink: 0, marginTop: 2, color: 'var(--accent, #3B82F6)' }} />
        <span style={{ fontSize: 11.5, lineHeight: 1.5 }}>
          {!hasData
            ? (isFa
                ? 'برای فعال‌سازی ارزیابی نسبت‌های قدرتی، رکوردهای حرکات اصلی را در جلسات تمرینی ثبت کنید.'
                : t('Compare your lifts against a published ratio table to find the weak link.'))
            : weakCount > 0
            ? (isFa
                ? `${toPersianDigits(weakCount)} حرکت نیاز به تقویت دارند؛ رفع این عدم تعادل‌ها بازدهی تمرین را بالا می‌برد.`
                : `${weakCount} lift(s) identified as lagging behind standard ratios.`)
            : (isFa
                ? 'تعادل بالاتنه و پایین‌تنه هماهنگ است؛ روند اضافه بار تدریجی را ادامه دهید.'
                : t('Balance between upper and lower body is on track; maintain progressive overload.'))}
        </span>
      </div>
    </div>
  )
}
