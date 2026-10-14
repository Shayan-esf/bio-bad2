import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { exOr } from '../../lib/exercise/exercises.js'
import { t, exerciseNameFor, exerciseNameClass } from '../../lib/i18n/i18n.js'
import { isFaLang, toPersianDigits } from '../../lib/i18n/persian-date.js'
import Icon from '../../components/ui/Icon.jsx'
import { Button, Segmented } from '../../components/ui/controls.jsx'
import { exercisePicker, bwSheet } from '../../sheets.jsx'
import { computeBalance, overrideKey, withOverride, bodyweightKgOf, targetFor } from '../../lib/progression/structuralBalance.js'
import { balanceStatusView } from '../../lib/progression/structuralBalance-view.js'
import { TEMPLATES, TEMPLATE_LIST, DEFAULT_TEMPLATE_ID, EVALUATION_MODES } from '../../lib/progression/structuralBalanceTemplates.js'
import { convertWeight } from '../../lib/progression/units.js'

const STATUS_COLOR = {
  balanced: 'var(--green)',
  borderline: 'var(--yellow)',
  weak: 'var(--red)',
  'no-data': 'var(--label-3)',
}

const TEMPLATE_DESCRIPTIONS = {
  poliquin: {
    fa: 'ارزیابی جامع توازن قدرت در عضلات بالاتنه و پایین‌تنه بر اساس نسبت‌های پرس سینه دست‌جمع و اسکوات کامل.',
    en: 'Upper and lower body strength ratios evaluated against close-grip bench press and full squat.',
  },
  thibaudeauPowerlifting: {
    fa: 'سنجش توازن ۳ گانه پاورلیفتینگ (اسکات، پرس سینه، ددلیفت و پرس نظامی) بر مبنای رکورد اسکات.',
    en: 'Powerlifting big three balance (squat, bench, deadlift and overhead press) based on squat 1RM.',
  },
  atg: {
    fa: 'سیستم ضدآسیب و تقویت تاندونی Ben Patrick (ATG) بر اساس تکرارهای معین و نسبت به وزن بدن.',
    en: 'Ben Patrick (ATG) joint longevity and structural strength evaluated against body weight.',
  },
}

// A role pointed at a custom exercise since deleted (on this device or another) still names
// something rather than showing a blank line.
const exerciseName = id => (id ? exerciseNameFor(exOr(id)) : null)

export default function StructuralBalance() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  // Own keys only: a synced or imported id such as "constructor" would otherwise find an
  // Object.prototype member and take the screen down.
  const templateId = Object.prototype.hasOwnProperty.call(TEMPLATES, S.balanceTemplate) ? S.balanceTemplate : DEFAULT_TEMPLATE_ID
  const template = TEMPLATES[templateId]
  const results = useMemo(() => computeBalance(S, template), [S, template])
  const bodyweightKg = useMemo(() => bodyweightKgOf(S), [S])

  const setOverride = (role, exId) => update(s => {
    s.balanceOverrides = withOverride(s.balanceOverrides, overrideKey(template, role), exId)
  })
  const clearOverride = role => setOverride(role, null)
  // Headed by what a pick does here, like the routine editor's Replace (#110): the picker's own
  // heading is "Add exercise".
  const changeExercise = role => {
    const picker = exercisePicker(ex => { setOverride(role, ex.id); picker.close() }, { title: t('Change exercise') })
  }

  const isFa = isFaLang()

  const summaryCounts = useMemo(() => {
    let balanced = 0, borderline = 0, weak = 0, noData = 0
    for (const r of results) {
      if (r.status === 'balanced') balanced++
      else if (r.status === 'borderline') borderline++
      else if (r.status === 'weak') weak++
      else noData++
    }
    return { balanced, borderline, weak, noData }
  }, [results])

  const hasMissingAnchor = useMemo(() => {
    return results.some(r => r.needsAnchor)
  }, [results])

  return <div className="narrow">
    <div className="hdr sb-hdr">
      <div className="sb-hdr-title">
        <h1>{t('Structural balance')}</h1>
        <div className="sub">{t('Compare your lifts against a published ratio table to find the weak link.')}</div>
      </div>
      <button
        className="iconbtn sb-back-btn"
        onClick={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
        aria-label={t('Back')}
      >
        <Icon name="chevronLeft" />
      </button>
    </div>

    {/* Summary Metric Cards */}
    <div className="home-metrics-grid" style={{ marginBottom: 12 }}>
      <div className="metric-stat-card">
        <span className="metric-stat-val" style={{ color: 'var(--green)' }}>
          {isFa ? toPersianDigits(summaryCounts.balanced) : summaryCounts.balanced}
        </span>
        <span className="metric-stat-lbl">{t('Balanced')}</span>
      </div>
      <div className="metric-stat-card">
        <span className="metric-stat-val" style={{ color: summaryCounts.weak > 0 ? 'var(--red)' : 'var(--label-2)' }}>
          {isFa ? toPersianDigits(summaryCounts.weak) : summaryCounts.weak}
        </span>
        <span className="metric-stat-lbl">{t('Weak')}</span>
      </div>
      <div className="metric-stat-card">
        <span className="metric-stat-val" style={{ color: summaryCounts.borderline > 0 ? 'var(--yellow)' : 'var(--label-2)' }}>
          {isFa ? toPersianDigits(summaryCounts.borderline) : summaryCounts.borderline}
        </span>
        <span className="metric-stat-lbl">{t('Borderline')}</span>
      </div>
      <div className="metric-stat-card">
        <span className="metric-stat-val" style={{ color: summaryCounts.noData > 0 ? 'var(--label-2)' : 'var(--green)' }}>
          {isFa ? toPersianDigits(summaryCounts.noData) : summaryCounts.noData}
        </span>
        <span className="metric-stat-lbl">{isFa ? 'بدون رکورد' : t('No data')}</span>
      </div>
    </div>

    {/* Template Selector */}
    <Segmented
      className="seg-range"
      value={templateId}
      onChange={id => update(s => { s.balanceTemplate = id })}
      options={TEMPLATE_LIST.map(tpl => ({ value: tpl.id, label: t(tpl.label) }))}
    />

    {/* Template Explanation Note */}
    <div style={{
      margin: '8px 4px 14px',
      fontSize: 12,
      color: 'var(--label-2)',
      lineHeight: 1.45,
      padding: '4px 6px'
    }}>
      {isFa ? TEMPLATE_DESCRIPTIONS[templateId]?.fa : TEMPLATE_DESCRIPTIONS[templateId]?.en}
    </div>

    {/* Anchor Lift Advisory Banner if missing */}
    {hasMissingAnchor && (
      <div style={{
        background: 'var(--surface)',
        border: '1px solid rgba(245, 158, 11, 0.25)',
        borderRadius: 16,
        padding: '12px 14px',
        marginBottom: 14,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10
      }}>
        <Icon name="info" style={{ color: 'var(--yellow)', fontSize: 18, flex: 'none', marginTop: 2 }} />
        <div style={{ fontSize: 12.5, lineHeight: 1.45, color: 'var(--label)' }}>
          <strong style={{ display: 'block', marginBottom: 2, color: 'var(--yellow)' }}>
            {isFa ? 'نیازمند ثبت حرکت پایه' : t('Anchor lift required')}
          </strong>
          {isFa
            ? 'نسبت‌های این سیستم بر پایه رکورد حرکت پایه محاسبه می‌شوند. برای فعال‌سازی امتیاز سایر حرکات، ابتدا رکوردی برای حرکت پایه ثبت کنید.'
            : t('Lifts in this system are compared against the anchor. Log sets for the anchor lift to score dependent lifts.')}
        </div>
      </div>
    )}

    {/* Lifts List */}
    <div className="card" style={{ marginTop: 8 }}>
      {results.map(r => {
        const role = template.roles.find(role => role.id === r.roleId)
        const view = balanceStatusView(r.status, r.needsAnchor)
        const exId = r.mappedExerciseId || r.configuredExerciseId
        const name = exerciseName(exId)
        const reps = role.evaluationMode === EVALUATION_MODES.REP_COUNT
        const actual = r.status === 'no-data' ? '–' : reps ? r.current.r : `${Math.round(r.actualPct)}%`
        const valueText = `${actual} / ${r.targetPct}${reps ? '' : '%'}`
        const progressPct = r.status === 'no-data' ? 0 : Math.min(100, Math.max(8, reps ? Math.round((r.current.r / r.targetPct) * 100) : Math.round((r.actualPct / r.targetPct) * 100)))

        // Benchmark calculation
        const unitLabel = t(S.unit || 'kg')
        const anchorRole = role.anchorRoleId ? template.roles.find(ro => ro.id === role.anchorRoleId) : null
        const anchorResult = role.anchorRoleId ? results.find(res => res.roleId === role.anchorRoleId) : null
        const anchorEstKg = anchorResult?.current?.estKg

        let targetDetailText = null
        if (role.evaluationMode === EVALUATION_MODES.LOAD_RATIO) {
          if (anchorEstKg > 0) {
            const targetKg = anchorEstKg * (r.targetPct / 100)
            const targetInUnit = Math.round(convertWeight(targetKg, 'kg', S.unit))
            targetDetailText = isFa
              ? `هدف: ${toPersianDigits(targetInUnit)} ${unitLabel} (${toPersianDigits(r.targetPct)}٪ از ${t(anchorRole?.label || '')})`
              : `Target: ${targetInUnit} ${unitLabel} (${r.targetPct}% of anchor)`
          } else if (role.anchorRoleId) {
            targetDetailText = isFa
              ? `هدف: ${toPersianDigits(r.targetPct)}٪ از ۱RM ${t(anchorRole?.label || 'حرکت پایه')}`
              : `Target: ${r.targetPct}% of anchor 1RM`
          }
        } else if (role.evaluationMode === EVALUATION_MODES.BODYWEIGHT_RATIO) {
          if (bodyweightKg > 0) {
            const targetKg = bodyweightKg * (r.targetPct / 100)
            const targetInUnit = Math.round(convertWeight(targetKg, 'kg', S.unit))
            targetDetailText = isFa
              ? `هدف: ${toPersianDigits(targetInUnit)} ${unitLabel} (${toPersianDigits(role.reps)} تکرار · ${toPersianDigits(r.targetPct)}٪ وزن بدن)`
              : `Target: ${targetInUnit} ${unitLabel} (${role.reps} reps · ${r.targetPct}% BW)`
          } else {
            targetDetailText = isFa
              ? `هدف: ${toPersianDigits(r.targetPct)}٪ وزن بدن (${toPersianDigits(role.reps)} تکرار)`
              : `Target: ${r.targetPct}% BW (${role.reps} reps)`
          }
        } else if (role.evaluationMode === EVALUATION_MODES.REP_COUNT) {
          const tRep = targetFor(role, S)
          targetDetailText = isFa
            ? `هدف: ${toPersianDigits(tRep)} تکرار با وزن بدن`
            : `Target: ${tRep} reps at bodyweight`
        }

        // Current lift record text
        let currentRecordText = null
        if (r.current) {
          if (role.evaluationMode === EVALUATION_MODES.REP_COUNT) {
            currentRecordText = isFa
              ? `رکورد شما: ${toPersianDigits(r.current.r)} تکرار`
              : `Your record: ${r.current.r} reps`
          } else {
            const loggedW = r.current.w > 0 ? `${isFa ? toPersianDigits(r.current.w) : r.current.w} ${unitLabel}` : (isFa ? 'وزن بدن' : 'BW')
            const repsStr = isFa ? `${toPersianDigits(r.current.r)} تکرار` : `${r.current.r} reps`
            const e1rmStr = r.current.estKg > 0
              ? ` · ${isFa ? 'برآورد ۱RM' : 'est 1RM'}: ${isFa ? toPersianDigits(Math.round(convertWeight(r.current.estKg, 'kg', S.unit))) : Math.round(convertWeight(r.current.estKg, 'kg', S.unit))} ${unitLabel}`
              : ''
            currentRecordText = isFa
              ? `رکورد شما: ${loggedW} × ${repsStr}${e1rmStr}`
              : `Your record: ${loggedW} × ${repsStr}${e1rmStr}`
          }
        }

        return (
          <div key={r.roleId} className="mrow" data-role-id={r.roleId} data-status={r.status}
            style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10, paddingBlock: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <span className="nm" style={{ minWidth: 0, whiteSpace: 'normal', overflowWrap: 'anywhere' }}>
                <span style={{ display: 'block', fontWeight: 700, fontSize: 15.5, color: 'var(--label)' }}>{t(role.label)}</span>
                <span className="small dim" style={{ display: 'block', marginTop: 2 }}>
                  <span className={exId ? exerciseNameClass(exOr(exId)) : ''} data-exercise-name>{name}</span>{r.isOverridden ? ` · ${t('Custom')}` : ''}
                </span>
                {r.needsBodyweight && <span className="small" data-needs-bodyweight style={{ display: 'block', color: 'var(--yellow)', marginTop: 3, fontWeight: 500 }}>
                  {t('Log your body weight to score this lift.')}
                </span>}
                {r.needsAnchor && <span className="small" data-needs-anchor style={{ display: 'block', color: 'var(--yellow)', marginTop: 3, fontWeight: 500 }}>
                  {t('Log the anchor lift to score this one.')}
                </span>}
              </span>
              <span className="v" style={{ textAlign: 'end', flexShrink: 0 }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  fontSize: 12, fontWeight: 700, padding: '3px 8px', borderRadius: 999,
                  background: `color-mix(in srgb, ${STATUS_COLOR[r.status]} 18%, transparent)`,
                  color: STATUS_COLOR[r.status]
                }}>
                  {t(view.label)}
                </span>
                <span className="dim small" style={{ display: 'block', marginTop: 4, fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}>{valueText}</span>
              </span>
            </div>

            {/* Target & Record Coaching Details */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              fontSize: 12,
              color: 'var(--label-2)',
              background: 'var(--surface-2)',
              padding: '7px 10px',
              borderRadius: 10
            }}>
              {targetDetailText && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontWeight: 600, color: 'var(--label)' }}>{targetDetailText}</span>
                </div>
              )}
              {currentRecordText ? (
                <div style={{ color: 'var(--label-1)', fontWeight: 500 }}>
                  {currentRecordText}
                </div>
              ) : (
                <div style={{ color: 'var(--label-3)' }}>
                  {isFa ? 'رکوردی برای این حرکت ثبت نشده است.' : t('No workout data logged for this exercise yet.')}
                </div>
              )}
            </div>

            {/* Visual ratio progress indicator */}
            <div style={{
              width: '100%', height: 6, borderRadius: 999, background: 'var(--surface-3)',
              overflow: 'hidden', margin: '2px 0 4px'
            }}>
              <div style={{
                width: `${progressPct}%`, height: '100%', borderRadius: 999,
                background: STATUS_COLOR[r.status],
                transition: 'width 0.3s ease'
              }} />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {r.needsBodyweight && <Button size="sm" variant="ghost" icon="plus" onClick={() => bwSheet()}>{t('Log body weight')}</Button>}
              <Button size="sm" variant="ghost" icon="pencil" onClick={() => changeExercise(role)}>{t('Change exercise')}</Button>
              {r.isOverridden && <Button size="sm" variant="ghost" onClick={() => clearOverride(role)}>{t('Use default exercise')}</Button>}
            </div>
          </div>
        )
      })}
    </div>
  </div>
}
