import React, { useState } from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { buildComprehensiveAnalysis } from '../../../../lib/profile/body-analysis.js'
import {
  FITNESS_GOALS,
  MUSCLE_ZONES_FRONT,
  MUSCLE_ZONES_BACK,
} from '../../../../lib/profile/profile-model.js'
import { useUI } from '../../../../store/ui/useUI.js'
import ComprehensiveBodyAnalysisSheet from '../../../../views/settings/ComprehensiveBodyAnalysisSheet.jsx'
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
      <div className="w-full rounded-2xl p-4 bg-[var(--surface-card)] border border-[var(--sep)] shadow-2xs mb-4 text-start transition-all">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <Icon name="scale" style={{ fontSize: 16 }} />
            </div>
            <div className="min-w-0">
              <h2 className="text-[13.5px] font-black text-[var(--label)] m-0 truncate">
                {isFa ? 'کارنامه آنالیز فیزیولوژی و متابولیسم' : 'Body & Metabolic Report'}
              </h2>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5 truncate">
                {isFa ? 'نیازمند ثبت قد و وزن در پروفایل' : 'Requires height and weight'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openAnalysisSheet()}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-black text-[11.5px] flex items-center gap-1.5 shadow-2xs active:scale-95 cursor-pointer transition-all shrink-0"
          >
            <Icon name="edit" style={{ fontSize: 13 }} />
            <span>{isFa ? 'ثبت مشخصات' : 'Complete'}</span>
          </button>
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
    <div className="w-full rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs mb-4 text-start relative overflow-hidden transition-all">
      {/* 1. Header Banner - Clean, short & lightweight */}
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[var(--sep)]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <h2 className="text-[14px] sm:text-[15px] font-black text-[var(--label)] m-0 truncate">
            {isFa ? 'کارنامه اختصاصی فیزیولوژی و متابولیسم' : 'Physiology & Metabolic Report'}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => openAnalysisSheet()}
          className="p-1 sm:px-2.5 sm:py-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] font-bold text-[11px] sm:text-[11.5px] flex items-center gap-1 shadow-2xs active:scale-95 cursor-pointer transition-all shrink-0"
          title={isFa ? 'ویرایش پرسشنامه' : 'Edit Questionnaire'}
        >
          <Icon name="edit" style={{ fontSize: 13 }} />
          <span className="hidden sm:inline">{isFa ? 'ویرایش' : 'Edit'}</span>
        </button>
      </div>

      {/* 2. Biometric Mascot Avatar - Compact container */}
      <BioTitanMascot
        bmi={bmi.bmi || 22}
        bfp={bfp.bfp || 18}
        gender={profile.gender || 'female'}
        isFa={isFa}
        rateAnalysis={rateAnalysis}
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

          {/* 5. Clean Key Metrics & Recommendations Grid */}
          <div className="pt-4 pb-1">
            <h3 className="text-[13px] font-black text-[var(--label)] flex items-center gap-2 m-0 mb-4 px-0.5">
              <span className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <Icon name="sparkles" size={13} />
              </span>
              <span>{isFa ? 'توصیه‌های کلیدی و هدف‌گذاری' : 'Key Targets & Recommendations'}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              {/* Calorie Intake */}
              <div className="relative overflow-hidden p-3.5 rounded-2xl bg-gradient-to-br from-amber-500/[0.08] via-[var(--surface-2)] to-[var(--surface-2)] border border-amber-500/25 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all">
                <div className="flex items-center justify-between text-[var(--label-3)] mb-2">
                  <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'کالری هدف روزانه' : 'Target Calories'}</span>
                  <div className="w-7 h-7 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
                    <Icon name="flame" size={14} />
                  </div>
                </div>
                <div>
                  <div className="text-[20px] font-black text-amber-500 font-mono tracking-tight leading-none mb-1">
                    {toPersianDigits(energy.tci)} <span className="text-[11px] font-bold text-amber-600/80 dark:text-amber-400/80">{isFa ? 'کالری/روز' : 'kcal/d'}</span>
                  </div>
                  <div className="text-[10.5px] font-medium text-[var(--label-3)] truncate">{energy.goalTextFa}</div>
                </div>
              </div>

              {/* LBM / Muscle Mass */}
              <div className="relative overflow-hidden p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/[0.08] via-[var(--surface-2)] to-[var(--surface-2)] border border-emerald-500/25 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all">
                <div className="flex items-center justify-between text-[var(--label-3)] mb-2">
                  <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'جرم بدون چربی (LBM)' : 'Lean Mass'}</span>
                  <div className="w-7 h-7 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
                    <Icon name="person" size={14} />
                  </div>
                </div>
                <div>
                  <div className="text-[20px] font-black text-emerald-500 font-mono tracking-tight leading-none mb-1">
                    {toPersianDigits(comp.lbmKg)} <span className="text-[11px] font-bold text-emerald-600/80 dark:text-emerald-400/80">{isFa ? 'کیلوگرم' : 'kg'}</span>
                  </div>
                  <div className="text-[10.5px] font-medium text-[var(--label-3)] truncate">{isFa ? 'عضلات، استخوان و اندام‌ها' : 'Muscles & organs'}</div>
                </div>
              </div>

              {/* Water Requirement */}
              <div className="relative overflow-hidden p-3.5 rounded-2xl bg-gradient-to-br from-sky-500/[0.08] via-[var(--surface-2)] to-[var(--surface-2)] border border-sky-500/25 flex flex-col justify-between shadow-2xs hover:shadow-xs transition-all">
                <div className="flex items-center justify-between text-[var(--label-3)] mb-2">
                  <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'آب مورد نیاز روزانه' : 'Daily Water'}</span>
                  <div className="w-7 h-7 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center">
                    <Icon name="drop" size={14} />
                  </div>
                </div>
                <div>
                  <div className="text-[20px] font-black text-sky-500 font-mono tracking-tight leading-none mb-1">
                    {toPersianDigits(water.ml)} <span className="text-[11px] font-bold text-sky-600/80 dark:text-sky-400/80">{isFa ? 'میلی‌لیتر' : 'ml'}</span>
                  </div>
                  <div className="text-[10.5px] font-medium text-[var(--label-3)] truncate">
                    {isFa ? `حدود ${toPersianDigits(water.glasses)} لیوان در روز` : `~${water.glasses} glasses`}
                  </div>
                </div>
              </div>
            </div>

            {/* Goal Timeline Banner */}
            <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between gap-3">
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

              <div className="text-end shrink-0">
                <div className="text-[13.5px] font-black text-amber-500 font-mono">
                  {forecast.reached ? (isFa ? 'به هدف رسیدید' : 'Goal Met') : toPersianDigits(forecast.labelFa)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Full-Width Drawer Toggle Bar (Natural and prominent position) */}
      <div className="pt-2">
        <button
          type="button"
          onClick={() => setIsExpanded(prev => !prev)}
          className="w-full py-2.5 px-4 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-black text-[12px] flex items-center justify-center gap-2 cursor-pointer transition-all shadow-2xs active:scale-[0.99]"
        >
          <span>{isExpanded ? (isFa ? 'بستن جزئیات کارنامه' : 'Collapse Details') : (isFa ? 'مشاهده کامل جزئیات و تحلیل متابولیسم' : 'View Full Details & Metabolic Analysis')}</span>
          <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 14 }} />
        </button>
      </div>
    </div>
  )
}
