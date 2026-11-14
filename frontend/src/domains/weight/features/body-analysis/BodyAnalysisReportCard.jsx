import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { buildComprehensiveAnalysis } from '../../../stats/lib/body-analysis.js'
import {
  FITNESS_GOALS,
  MUSCLE_ZONES_FRONT,
  MUSCLE_ZONES_BACK,
} from '@shared/lib/profile/profile-model.js'
import { useUI } from '@store/ui/useUI.js'
import ComprehensiveBodyAnalysisSheet from '../../components/ComprehensiveBodyAnalysisSheet.jsx'
import BioTitanMascot from './BioTitanMascot.jsx'
import BodyGaugesAndTablesWidget from './BodyGaugesAndTablesWidget.jsx'
import BodyMetabolismChartsWidget from './BodyMetabolismChartsWidget.jsx'

export default function BodyAnalysisReportCard({
  S,
  update,
  latestWeight = null,
  isFa = true,
  rateAnalysis = null,
}) {
  const profile = S?.profile || {}
  const analysis = buildComprehensiveAnalysis(profile, latestWeight?.w)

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

  // Compact by default to keep the view uncluttered
  const [isExpanded, setIsExpanded] = useState(false)

  // Empty state if user has never provided height & weight biometrics
  if (!analysis.hasBiometrics) {
    return (
      <div className="card card-blue mb-4">
        <div className="flex items-start gap-3">
          <CardIcon name="scale" tone="blue" size="sm" className="mt-0.5" />
          <div className="min-w-0 flex-1">
            <h2 className="text-[13px] font-black text-[var(--label)] m-0 leading-tight">
              {isFa ? 'کارنامه آنالیز فیزیولوژی و متابولیسم' : 'Body & Metabolic Report'}
            </h2>
            <p className="text-[11px] text-[var(--label-2)] m-0 mt-1 leading-relaxed">
              {isFa ? 'نیازمند ثبت قد و وزن در پروفایل' : 'Requires height and weight'}
            </p>
            <button
              type="button"
              onClick={() => openAnalysisSheet()}
              className="mt-3 w-full h-11 rounded-xl bg-[var(--primary-action)] text-[var(--on-primary)] font-black text-[12px] inline-flex items-center justify-center gap-1.5 active:scale-[0.98] cursor-pointer transition-transform"
            >
              <Icon name="pencil" size={14} />
              <span>{isFa ? 'ثبت مشخصات' : 'Complete Profile'}</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Muscle label resolver
  const allMuscles = [...MUSCLE_ZONES_FRONT, ...MUSCLE_ZONES_BACK]
  const muscleLabels = analysis.focusMuscles.map(id => {
    const found = allMuscles.find(m => m.id === id)
    return found ? found.labelFa : id
  })
  const muscleText = muscleLabels.length ? muscleLabels.slice(0, 3).join('، ') : 'کل بدن'

  const goalObj = FITNESS_GOALS.find(g => g.id === analysis.goal)
  const goalLabel = goalObj ? goalObj.labelFa : 'تناسب اندام'

  // Metric color tokens
  const bmi = analysis.bmiInfo
  const bfp = analysis.bfpInfo
  const comp = analysis.comp
  const energy = analysis.energy
  const macros = analysis.macros
  const water = analysis.water
  const forecast = analysis.goalForecast

  return (
    <section className="card card-blue mb-4">
      {/* 1. Header */}
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--sep)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="chartLine" tone="blue" size="sm" />
          <div className="min-w-0">
            <h2 className="text-[13.5px] font-black text-[var(--label)] m-0 leading-tight truncate">
              {isFa ? 'کارنامه فیزیولوژی و متابولیسم' : 'Physiology & Metabolic Report'}
            </h2>
            <p className="text-[10.5px] text-[var(--label-3)] m-0 mt-0.5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--green)] animate-pulse shrink-0" />
              {isFa ? 'به‌روزرسانی‌شده با آخرین وزن' : 'Updated with latest weight'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openAnalysisSheet()}
          className="w-10 h-10 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] inline-flex items-center justify-center active:scale-95 cursor-pointer transition-colors shrink-0"
          title={isFa ? 'ویرایش پرسشنامه' : 'Edit Questionnaire'}
          aria-label={isFa ? 'ویرایش پرسشنامه' : 'Edit Questionnaire'}
        >
          <Icon name="pencil" size={15} />
        </button>
      </div>

      {/* 2. Biometric Mascot Avatar - Compact container */}
      <BioTitanMascot
        bmi={bmi.bmi || 22}
        bfp={bfp.bfp || 18}
        gender={profile.gender || 'female'}
        isFa={isFa}
        rateAnalysis={rateAnalysis}
        targetW={S?.targetW ? Number(S.targetW) : null}
        currentW={latestWeight?.w ?? null}
      />

      {/* Accordion Collapsible Detail Section */}
      {isExpanded && (
        <div className="space-y-4 pt-1 mb-3">
          {/* 3. Speedometer Gauges & Reference Tables Widget */}
          <BodyGaugesAndTablesWidget
            bmi={bmi.bmi || 24.2}
            bfp={bfp.bfp || 18.2}
            gender={profile.gender || 'male'}
            isFa={isFa}
          />

          {/* 4. Metabolism & Physiology Charts Widget */}
          <BodyMetabolismChartsWidget
            comp={comp}
            energy={energy}
            macros={macros}
            isFa={isFa}
          />

          {/* 5. Key Metrics & Recommendations Grid */}
          <div className="pt-4 pb-1">
            <h3 className="text-[13px] font-black text-[var(--label)] flex items-center gap-2 m-0 mb-3 px-0.5">
              <CardIcon name="sparkles" tone="blue" size="sm" className="!w-7 !h-7 !text-[14px] !rounded-[9px]" />
              <span>{isFa ? 'توصیه‌های کلیدی و هدف‌گذاری' : 'Key Targets & Recommendations'}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3">
              {/* Calorie Intake */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'کالری هدف روزانه' : 'Target Calories'}</span>
                  <CardIcon name="flame" tone="amber" size="sm" className="!w-7 !h-7 !text-[14px] !rounded-[9px]" />
                </div>
                <div>
                  <div className="text-[20px] font-black text-[var(--label)] tabular-nums tracking-tight leading-none mb-1">
                    {toPersianDigits(energy.tci)} <span className="text-[11px] font-bold text-[var(--label-3)]">{isFa ? 'کالری/روز' : 'kcal/d'}</span>
                  </div>
                  <div className="text-[10.5px] font-medium text-[var(--label-3)] truncate">{energy.goalTextFa}</div>
                </div>
              </div>

              {/* LBM / Muscle Mass */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'جرم بدون چربی (LBM)' : 'Lean Mass'}</span>
                  <CardIcon name="person" tone="mint" size="sm" className="!w-7 !h-7 !text-[14px] !rounded-[9px]" />
                </div>
                <div>
                  <div className="text-[20px] font-black text-[var(--label)] tabular-nums tracking-tight leading-none mb-1">
                    {toPersianDigits(comp.lbmKg)} <span className="text-[11px] font-bold text-[var(--label-3)]">{isFa ? 'کیلوگرم' : 'kg'}</span>
                  </div>
                  <div className="text-[10.5px] font-medium text-[var(--label-3)] truncate">{isFa ? 'عضلات، استخوان و اندام‌ها' : 'Muscles & organs'}</div>
                </div>
              </div>

              {/* Water Requirement */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'آب مورد نیاز روزانه' : 'Daily Water'}</span>
                  <CardIcon name="drop" tone="blue" size="sm" className="!w-7 !h-7 !text-[14px] !rounded-[9px]" />
                </div>
                <div>
                  <div className="text-[20px] font-black text-[var(--label)] tabular-nums tracking-tight leading-none mb-1">
                    {toPersianDigits(water.ml)} <span className="text-[11px] font-bold text-[var(--label-3)]">{isFa ? 'میلی‌لیتر' : 'ml'}</span>
                  </div>
                  <div className="text-[10.5px] font-medium text-[var(--label-3)] truncate">
                    {isFa ? `حدود ${toPersianDigits(water.glasses)} لیوان در روز` : `~${water.glasses} glasses`}
                  </div>
                </div>
              </div>
            </div>

            {/* Goal Timeline Banner */}
            <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CardIcon name="target" tone="blue" size="sm" className="!w-7 !h-7 !text-[14px] !rounded-[9px]" />
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[11.5px] font-black text-[var(--label)] truncate">
                    {isFa ? 'پیش‌بینی زمان رسیدن به وزن هدف' : 'Goal Timeline'}
                  </div>
                  <div className="text-[10.5px] text-[var(--label-2)] truncate">
                    {forecast.reached
                      ? (isFa ? 'شما در محدوده وزن هدف خود هستید.' : 'Goal reached!')
                      : (isFa ? `${toPersianDigits(forecast.deltaKg)} کیلوگرم تا هدف (${goalLabel})` : `${forecast.deltaKg} kg to goal`)}
                  </div>
                </div>
              </div>

              <div className="text-end shrink-0">
                <div className={`text-[13px] font-black tabular-nums whitespace-nowrap ${forecast.reached ? 'text-[var(--status-good-text)]' : 'text-[var(--label)]'}`}>
                  {forecast.reached ? (isFa ? 'به هدف رسیدید' : 'Goal Met') : toPersianDigits(forecast.labelFa)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Full-Width Drawer Toggle Bar */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setIsExpanded(prev => !prev)}
          aria-expanded={isExpanded}
          className="w-full h-11 px-4 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-black text-[12px] flex items-center justify-center gap-2 cursor-pointer transition-colors active:scale-[0.99]"
        >
          <span>{isExpanded ? (isFa ? 'بستن جزئیات کارنامه' : 'Collapse Details') : (isFa ? 'مشاهده کامل جزئیات و تحلیل متابولیسم' : 'View Full Details & Metabolic Analysis')}</span>
          <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 14 }} />
        </button>
      </div>
    </section>
  )
}
