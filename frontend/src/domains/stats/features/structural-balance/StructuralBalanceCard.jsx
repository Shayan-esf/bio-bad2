import { useMemo } from 'react'
import { TEMPLATES, DEFAULT_TEMPLATE_ID } from '../../../../lib/progression/structuralBalanceTemplates.js'
import { computeBalance } from '../../../../lib/progression/structuralBalance.js'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'
import { t, getLang, baseLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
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
      ? 'var(--green)'
      : r.status === 'borderline'
      ? 'var(--yellow)'
      : 'var(--red)'
    return { name: roleLabel, pct, target, status: r?.status || 'no-data', color, isScored }
  })

  return (
    <div className="card card-stress card-spec" {...tappable(() => nav('/structural-balance'))} style={{ cursor: 'pointer' }}>
      <div className="card-spec-header">
        <div className="card-spec-header-right">
          <span className="card-icon-squircle blue">
            <Icon name="gauge" />
          </span>
          <div>
            <h2 className="card-spec-title" style={{ margin: 0 }}>{isFa ? 'تعادل ساختاری عضلات' : t('Structural balance')}</h2>
            <div className="card-spec-sub">{isFa ? 'ارزیابی توازن قدرت و هارمونی لیفت‌های اصلی' : t('See which lift is holding back the rest.')}</div>
          </div>
        </div>
        <button
          className="card-circle-open-btn"
          onClick={e => { e.stopPropagation(); nav('/structural-balance') }}
          aria-label={t('Open')}
          type="button"
        >
          <span className="sr-only">{t('Open')}</span>
          <Icon name="chevronRight" />
        </button>
      </div>

      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val" style={{ color: hasData ? 'inherit' : 'var(--label-3)' }}>
          {hasData ? (isFa ? toPersianDigits(score) : score) : '–'}
          <span className="card-spec-metric-max"> / {isFa ? '۱۰۰' : '100'}</span>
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
      <div className="card-spec-metric-desc">
        {!hasData
          ? (isFa ? 'رکوردی برای حرکات این سیستم ثبت نشده؛ برای ارزیابی، تمرینات خود را ثبت کنید.' : t('Compare your lifts against a published ratio table to find the weak link.'))
          : isFa
          ? `${toPersianDigits(balancedCount)} از ${toPersianDigits(results.length)} حرکت در وضعیت متعادل قرار دارند.`
          : `${balancedCount} of ${results.length} lifts balanced against target ratios.`}
      </div>

      <div className="card-spec-chart card-struct-chart">
        <div className="struct-bars-preview">
          {displayLifts.map((lift, i) => (
            <div key={i} className="struct-bar-row">
              <div className="struct-bar-meta">
                <span className="struct-bar-name">{lift.name}</span>
                <span className="struct-bar-target">
                  {lift.isScored ? `${isFa ? toPersianDigits(lift.pct) : lift.pct}%` : '–'}
                  <span className="dim"> / {isFa ? toPersianDigits(lift.target) : lift.target}%</span>
                </span>
              </div>
              <div className="struct-bar-track">
                <div
                  className="struct-bar-fill"
                  style={{
                    width: `${Math.min(100, (lift.pct / (lift.target || 100)) * 100)}%`,
                    background: lift.color,
                  }}
                />
                <div
                  className="struct-bar-target-marker"
                  style={{ left: '100%' }}
                  title={`${isFa ? 'هدف نسبت:' : 'Target:'} ${lift.target}%`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Action awareness bar */}
      <div className="flex items-center justify-between gap-2 pt-1" onClick={e => e.stopPropagation()}>
        <button
          type="button"
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--label-1)] transition-colors border border-[var(--sep)]"
          onClick={() => nav('/structural-balance')}
        >
          <Icon name="gauge" style={{ fontSize: 13 }} />
          <span>{isFa ? 'تحلیل جامع نسبت‌های قدرتی' : t('Structural balance')}</span>
        </button>
      </div>

      <div className="card-spec-insight">
        <Icon name="sparkles" />
        <span>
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
