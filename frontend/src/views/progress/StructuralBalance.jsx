import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { exOr } from '@domains/exercises/lib/exercises.js'
import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import { isFaLang, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { Button, Segmented } from '@shared/ui/controls.jsx'
import { exercisePicker, bwSheet } from '@app/sheets.jsx'
import { computeBalance, overrideKey, withOverride, bodyweightKgOf, targetFor } from '@domains/workout/lib/progression/structuralBalance.js'
import { balanceStatusView } from '@domains/workout/lib/progression/structuralBalance-view.js'
import { TEMPLATES, TEMPLATE_LIST, DEFAULT_TEMPLATE_ID, EVALUATION_MODES } from '@domains/workout/lib/progression/structuralBalanceTemplates.js'
import { convertWeight } from '@domains/workout/lib/progression/units.js'
import { isAddonActive, activateAddon } from '@domains/addons/lib/addon-store.js'
import { StructuralBalanceInfoDialog } from '@domains/stats/index.js'
import { buildBalanceShareCard } from '@domains/stats/lib/proud-share-cards.js'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'

const STATUS_COLOR = {
  balanced: 'var(--green, #10b981)',
  borderline: 'var(--yellow, #f59e0b)',
  weak: 'var(--red, #ef4444)',
  'no-data': 'var(--label-3, #94a3b8)',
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
  const toast = useUI(s => s.toast)
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const share = useShareCard()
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

  return <div className="narrow pb-12 relative isolate min-h-screen">
    <PageHeader
      title={isFa ? 'تعادل ساختاری عضلات' : t('Structural balance')}
      subtitle={isFa
        ? 'سنجش توازن قدرت حرکات با جدول نسبت‌های استاندارد'
        : t('Compare your lifts against a published ratio table to find the weak link.')}
      icon="scale"
      iconColor="blue"
      heroImage="hero-structural-balance.webp"
      onBack={() => (window.history.length > 1 ? nav(-1) : nav('/stats'))}
      onShare={() => share.open(buildBalanceShareCard({
        isFa,
        balanced: summaryCounts.balanced,
        weak: summaryCounts.weak,
        borderline: summaryCounts.borderline,
        anchorName: template?.name || (isFa ? 'پرس سینه دست‌جمع / اسکات' : 'Anchor lift'),
      }))}
      shareTitle={isFa ? 'اشتراک‌گذاری کارنامه تعادل ساختاری' : 'Share structural balance'}
      onInfo={() => setShowInfoDialog(true)}
      infoTitle={isFa ? 'راهنمای علمی تعادل ساختاری عضلات' : 'Structural balance guide'}
    />

    {/* Addon Activation Banner if not active */}
    {!isAddonActive(S, 'structural_balance') && (
      <div className="card mb-4 p-3.5 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-transparent border border-blue-500/20 rounded-2xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-500 flex items-center justify-center shrink-0">
            <Icon name="sparkles" style={{ fontSize: 16 }} />
          </div>
          <div className="text-xs">
            <div className="font-extrabold text-[var(--label)]">
              {isFa ? 'افزودنی تعادل ساختاری غیرفعال است' : 'Structural Balance Addon Inactive'}
            </div>
            <div className="text-[var(--label-2)] mt-0.5 text-[11px]">
              {isFa
                ? 'برای نمایش دائمی کارت در تب آمار، آن را فعال کنید.'
                : 'Activate to show this card permanently on Stats tab.'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => activateAddon(update, 'structural_balance', toast, isFa)}
          className="px-3 py-1.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs shrink-0 cursor-pointer shadow-sm transition-all"
        >
          {isFa ? 'فعال‌سازی' : 'Activate'}
        </button>
      </div>
    )}

    {/* Summary Metric Cards */}
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
      {/* Card 1: Balanced */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className="metric-stat-card green"
      >
        <div className="metric-stat-top">
          <div className="metric-stat-icon-wrap green">
            <Icon name="check" />
          </div>
          <span className="metric-stat-badge">
            {isFa ? 'هدف ۱۰۰٪' : 'Target'}
          </span>
        </div>
        <div className="metric-stat-body">
          <div className="metric-stat-val-row">
            <span className="metric-stat-num metric-stat-val" style={{ color: 'var(--green)' }}>
              {isFa ? toPersianDigits(summaryCounts.balanced) : summaryCounts.balanced}
            </span>
            <span className="metric-stat-unit">{isFa ? 'حرکت' : 'lifts'}</span>
          </div>
          <span className="metric-stat-lbl">{isFa ? 'حرکات متعادل' : t('Balanced')}</span>
        </div>
      </motion.div>

      {/* Card 2: Weak */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className="metric-stat-card purple"
      >
        <div className="metric-stat-top">
          <div className="metric-stat-icon-wrap" style={{ background: 'rgba(239, 68, 68, 0.12)', color: 'var(--red, #ef4444)' }}>
            <Icon name="arrowDown" />
          </div>
          <span className="metric-stat-badge" style={{ color: summaryCounts.weak > 0 ? 'var(--red, #ef4444)' : undefined }}>
            {isFa ? 'اولویت' : 'Focus'}
          </span>
        </div>
        <div className="metric-stat-body">
          <div className="metric-stat-val-row">
            <span className="metric-stat-num metric-stat-val" style={{ color: summaryCounts.weak > 0 ? 'var(--red, #ef4444)' : 'var(--label-2)' }}>
              {isFa ? toPersianDigits(summaryCounts.weak) : summaryCounts.weak}
            </span>
            <span className="metric-stat-unit">{isFa ? 'حرکت' : 'lifts'}</span>
          </div>
          <span className="metric-stat-lbl">{isFa ? 'نیازمند تقویت' : t('Weak')}</span>
        </div>
      </motion.div>

      {/* Card 3: Borderline */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className="metric-stat-card orange"
      >
        <div className="metric-stat-top">
          <div className="metric-stat-icon-wrap orange">
            <Icon name="info" />
          </div>
          <span className="metric-stat-badge">
            {isFa ? 'نزدیک هدف' : 'Near'}
          </span>
        </div>
        <div className="metric-stat-body">
          <div className="metric-stat-val-row">
            <span className="metric-stat-num metric-stat-val" style={{ color: summaryCounts.borderline > 0 ? 'var(--yellow, #f59e0b)' : 'var(--label-2)' }}>
              {isFa ? toPersianDigits(summaryCounts.borderline) : summaryCounts.borderline}
            </span>
            <span className="metric-stat-unit">{isFa ? 'حرکت' : 'lifts'}</span>
          </div>
          <span className="metric-stat-lbl">{isFa ? 'وضعیت مرزی' : t('Borderline')}</span>
        </div>
      </motion.div>

      {/* Card 4: No Data */}
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className="metric-stat-card blue"
      >
        <div className="metric-stat-top">
          <div className="metric-stat-icon-wrap blue">
            <Icon name="scale" />
          </div>
          <span className="metric-stat-badge">
            {isFa ? 'ثبت نشده' : 'Empty'}
          </span>
        </div>
        <div className="metric-stat-body">
          <div className="metric-stat-val-row">
            <span className="metric-stat-num metric-stat-val" style={{ color: summaryCounts.noData > 0 ? 'var(--label-2)' : 'var(--green, #10b981)' }}>
              {isFa ? toPersianDigits(summaryCounts.noData) : summaryCounts.noData}
            </span>
            <span className="metric-stat-unit">{isFa ? 'حرکت' : 'lifts'}</span>
          </div>
          <span className="metric-stat-lbl">{isFa ? 'بدون رکورد' : t('No data')}</span>
        </div>
      </motion.div>
    </div>

    {/* Template Selector Card */}
    <div className="card p-3.5 mb-4">
      <div className="flex items-center justify-between mb-2.5 px-1">
        <span className="text-xs font-bold text-[var(--label)] flex items-center gap-1.5">
          <Icon name="sliders" style={{ fontSize: 13 }} className="text-blue-500" />
          <span>{isFa ? 'سیستم و استاندارد مرجع' : t('Evaluation standard')}</span>
        </span>
        <span className="text-[11px] font-semibold text-[var(--label-3)]">
          {isFa ? `${toPersianDigits(results.length)} حرکت شاخص` : `${results.length} benchmark lifts`}
        </span>
      </div>
      <Segmented
        className="seg-range w-full"
        value={templateId}
        onChange={id => update(s => { s.balanceTemplate = id })}
        options={TEMPLATE_LIST.map(tpl => ({ value: tpl.id, label: t(tpl.label) }))}
      />
      <div className="text-xs text-[var(--label-2)] leading-relaxed mt-2.5 px-3 py-2.5 rounded-xl bg-[var(--surface-2)]/70 border border-[var(--sep)]">
        {isFa ? TEMPLATE_DESCRIPTIONS[templateId]?.fa : TEMPLATE_DESCRIPTIONS[templateId]?.en}
      </div>
    </div>

    {/* Anchor Lift Advisory Banner if missing */}
    {hasMissingAnchor && (
      <div className="card-spec-insight mb-4 p-3.5 sm:p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3">
        <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-none mt-0.5">
          <Icon name="info" style={{ fontSize: 16 }} />
        </div>
        <div className="text-xs leading-relaxed text-[var(--label)] flex-1">
          <strong className="block mb-0.5 font-bold text-amber-600 dark:text-amber-400">
            {isFa ? 'نیازمند ثبت حرکت پایه' : t('Anchor lift required')}
          </strong>
          <span className="text-[var(--label-2)]">
            {isFa
              ? 'نسبت‌های این سیستم بر پایه رکورد حرکت پایه محاسبه می‌شوند. برای فعال‌سازی امتیاز سایر حرکات، ابتدا رکوردی برای حرکت پایه ثبت کنید.'
              : t('Lifts in this system are compared against the anchor. Log sets for the anchor lift to score dependent lifts.')}
          </span>
        </div>
      </div>
    )}

    {/* Lifts List */}
    <div className="card blue p-4 sm:p-5 mb-4">
      <div className="flex items-center justify-between mb-3 px-0.5">
        <h2 className="text-base font-extrabold m-0 text-[var(--label)] flex items-center gap-2">
          <span>{isFa ? 'ارزیابی نسبت حرکات' : t('Lift ratios')}</span>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface-3)] text-[var(--label-2)]">
            {isFa ? `${toPersianDigits(results.length)} حرکت` : `${results.length} lifts`}
          </span>
        </h2>
      </div>

      <div className="flex flex-col divide-y divide-[var(--sep)]">
        {results.map(r => {
          const role = template.roles.find(role => role.id === r.roleId)
          const view = balanceStatusView(r.status, r.needsAnchor)
          const exId = r.mappedExerciseId || r.configuredExerciseId
          const name = exerciseName(exId)
          const reps = role.evaluationMode === EVALUATION_MODES.REP_COUNT
          const actual = r.status === 'no-data'
            ? '–'
            : reps
            ? (isFa ? toPersianDigits(r.current.r) : r.current.r)
            : `${isFa ? toPersianDigits(Math.round(r.actualPct)) : Math.round(r.actualPct)}%`
          const targetText = isFa ? toPersianDigits(r.targetPct) : r.targetPct
          const valueText = `${actual} / ${targetText}${reps ? '' : '%'}`
          const progressPct = r.status === 'no-data'
            ? 0
            : Math.min(100, Math.max(8, reps ? Math.round((r.current.r / r.targetPct) * 100) : Math.round((r.actualPct / r.targetPct) * 100)))

          // Benchmark calculation
          const unit = S.unit || 'kg'
          const unitLabel = isFa ? (unit === 'kg' ? 'ک‌گ' : unit) : t(unit)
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
              const loggedW = r.current.w > 0
                ? `${isFa ? toPersianDigits(r.current.w) : r.current.w} ${unitLabel}`
                : (isFa ? 'وزن بدن' : 'BW')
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
            <div
              key={r.roleId}
              className="mrow py-3.5 first:pt-1 last:pb-1"
              data-role-id={r.roleId}
              data-status={r.status}
              style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}
            >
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
                padding: '8px 12px',
                borderRadius: 12,
                border: '1px solid var(--sep)'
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
                {r.needsBodyweight && (
                  <Button size="sm" variant="ghost" icon="plus" onClick={() => bwSheet()}>
                    {t('Log body weight')}
                  </Button>
                )}
                <Button size="sm" variant="ghost" icon="pencil" onClick={() => changeExercise(role)}>
                  {t('Change exercise')}
                </Button>
                {r.isOverridden && (
                  <Button size="sm" variant="ghost" onClick={() => clearOverride(role)}>
                    {t('Use default exercise')}
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>

    {/* Share Studio */}
    <ShareCardStudio {...share.studioProps} />

    {/* Info Science Dialog */}
    <StructuralBalanceInfoDialog
      isOpen={showInfoDialog}
      onClose={() => setShowInfoDialog(false)}
    />
  </div>
}
