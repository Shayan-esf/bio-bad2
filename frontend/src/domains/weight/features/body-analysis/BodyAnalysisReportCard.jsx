import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { buildComprehensiveAnalysis } from '@domains/stats/lib/body-analysis.js'
import { FITNESS_GOALS } from '@shared/lib/profile/profile-model.js'
import ComprehensiveBodyAnalysisSheet from '@domains/weight/components/ComprehensiveBodyAnalysisSheet.jsx'
import BioTitanMascot from './BioTitanMascot.jsx'
import BodyAnalysisMetricStrip from './BodyAnalysisMetricStrip.jsx'
import BodyGaugesAndTablesWidget from './BodyGaugesAndTablesWidget.jsx'
import BodyMetabolismChartsWidget from './BodyMetabolismChartsWidget.jsx'

/**
 * Physiology & metabolic report — one card, one reading column.
 *
 * The companion, the headline numbers and the detail widgets all sit directly on
 * this surface: no card-inside-a-card, no nested bordered tiles. Everything below
 * the numbers lives behind a single disclosure so the collapsed card stays short.
 */
export default function BodyAnalysisReportCard({
  S,
  update,
  latestWeight = null,
  isFa = true,
  rateAnalysis = null,
}) {
  const profile = S?.profile || {}
  const analysis = buildComprehensiveAnalysis(profile, latestWeight?.w)
  const [isExpanded, setIsExpanded] = useState(false)

  const openAnalysisSheet = (stepIndex = null) => {
    useUI.getState().openSheet(close => (
      <ComprehensiveBodyAnalysisSheet
        S={S}
        update={update}
        close={close}
        isFa={isFa}
        startAtStep={stepIndex}
      />
    ))
  }

  const editButton = (
    <button
      type="button"
      onClick={() => openAnalysisSheet()}
      className="flex h-10 w-10 flex-none cursor-pointer items-center justify-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:bg-[var(--surface-3)] hover:text-[var(--label)] active:scale-95"
      title={isFa ? 'ویرایش پرسشنامه' : 'Edit questionnaire'}
      aria-label={isFa ? 'ویرایش پرسشنامه' : 'Edit questionnaire'}
    >
      <Icon name="pencil" size={15} />
    </button>
  )

  // Nothing to report until height and weight exist.
  if (!analysis.hasBiometrics) {
    return (
      <section className="card card-blue mb-4">
        <div className="flex items-start gap-3">
          <CardIcon name="scale" tone="blue" size="sm" className="mt-0.5" />
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-[13px] font-black leading-tight text-[var(--label)]">
              {isFa ? 'کارنامه فیزیولوژی و متابولیسم' : 'Physiology & metabolic report'}
            </h2>
            <p className="m-0 mt-1 text-[11px] leading-relaxed text-[var(--label-2)]">
              {isFa
                ? 'هنوز اطلاعات فیزیکی شما ثبت‌نشده است. با ثبت قد و وزن، کارنامه ساخته می‌شود.'
                : 'No physical data yet. Add your height and weight to build the report.'}
            </p>
            <button
              type="button"
              onClick={() => openAnalysisSheet()}
              className="mt-3 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--primary-action)] text-[12px] font-black text-[var(--on-primary)] transition-transform active:scale-[0.98]"
            >
              <Icon name="pencil" size={14} />
              <span>{isFa ? 'تکمیل مشخصات و فعال‌سازی' : 'Complete profile'}</span>
            </button>
          </div>
        </div>
      </section>
    )
  }

  const bmi = analysis.bmiInfo
  const bfp = analysis.bfpInfo
  const goalObj = FITNESS_GOALS.find(g => g.id === analysis.goal)
  const goalLabel = goalObj ? goalObj.labelFa : 'تناسب اندام'
  const detailsId = 'body-analysis-details'

  return (
    <section className="card card-blue mb-4">
      {/* Header */}
      <div className="mb-1 flex items-center justify-between gap-2 pb-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="chartLine" tone="blue" size="sm" />
          <div className="min-w-0">
            <h2 className="m-0 truncate text-[13.5px] font-black leading-tight text-[var(--label)]">
              {isFa ? 'کارنامه فیزیولوژی و متابولیسم' : 'Physiology & metabolic report'}
            </h2>
            <p className="m-0 mt-0.5 flex items-center gap-1.5 text-[10.5px] text-[var(--label-3)]">
              <span className="h-1.5 w-1.5 flex-none animate-pulse rounded-full bg-[var(--green)]" />
              {isFa ? 'به‌روزرسانی‌شده با آخرین وزن' : 'Updated with your latest weight'}
            </p>
          </div>
        </div>
        {editButton}
      </div>

      {/* The companion, flat on the card surface */}
      <BioTitanMascot
        variant="embedded"
        bmi={bmi.bmi || 22}
        bfp={bfp.bfp || 18}
        gender={profile.gender || 'female'}
        isFa={isFa}
        rateAnalysis={rateAnalysis}
        targetW={S?.targetW ? Number(S.targetW) : null}
        currentW={latestWeight?.w ?? null}
      />

      {/* Headline numbers + goal forecast */}
      <BodyAnalysisMetricStrip
        energy={analysis.energy}
        comp={analysis.comp}
        water={analysis.water}
        forecast={analysis.goalForecast}
        goalLabel={goalLabel}
        isFa={isFa}
      />

      {/* Full report: gauges, reference tables and metabolism charts */}
      <div id={detailsId}>
        {isExpanded && (
          <div className="mt-3 border-t border-[var(--sep)] pt-3.5">
            <BodyGaugesAndTablesWidget
              flat
              bmi={bmi.bmi || 24.2}
              bfp={bfp.bfp || 18.2}
              gender={profile.gender || 'male'}
              isFa={isFa}
            />
            <BodyMetabolismChartsWidget
              flat
              comp={analysis.comp}
              energy={analysis.energy}
              macros={analysis.macros}
              isFa={isFa}
            />
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setIsExpanded(prev => !prev)}
        aria-expanded={isExpanded}
        aria-controls={detailsId}
        className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-[12px] font-black text-[var(--brand-blue)] transition-colors hover:bg-[var(--surface-2)] active:scale-[0.99]"
      >
        <span>
          {isExpanded
            ? (isFa ? 'بستن جزئیات کارنامه' : 'Hide report details')
            : (isFa ? 'مشاهده جزئیات و تحلیل متابولیسم' : 'Show details & metabolic analysis')}
        </span>
        <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} size={14} />
      </button>
    </section>
  )
}
