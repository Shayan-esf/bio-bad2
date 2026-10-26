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

  const [isExpanded, setIsExpanded] = useState(true)

  // Empty state if user has never provided height & weight biometrics
  if (!analysis.hasBiometrics) {
    return (
      <div className="w-full rounded-[28px] p-5 sm:p-6 bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs mb-5 text-start relative overflow-hidden transition-all">
        <div className="flex items-center gap-3 mb-4 pb-3 border-b border-[var(--sep)]">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <Icon name="scale" style={{ fontSize: 20 }} />
          </div>
          <div>
            <h2 className="text-[16px] font-black text-[var(--label)] m-0 leading-tight">
              {isFa ? 'کارنامه آنالیز جامع بدن و متابولیسم' : 'Comprehensive Body & Metabolic Report'}
            </h2>
            <p className="text-[11.5px] text-[var(--label-3)] mt-0.5 m-0">
              {isFa ? 'نیاز به ثبت اولیه مشخصات قد و وزن' : 'Requires initial height and weight entry'}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)]/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-start">
            <div className="text-[13px] font-black text-[var(--label)]">
              {isFa ? 'هنوز اطلاعات فیزیکی شما ثبت نشده است' : 'Biometric data not completed yet'}
            </div>
            <p className="text-[11.5px] text-[var(--label-2)] m-0 max-w-md leading-relaxed">
              {isFa
                ? 'برای محاسبه دقیق درصد چربی بدن (BFP)، متابولیسم پایه (BMR)، کالری روزانه و شاخص توده بدنی (BMI)، لطفاً مشخصات خود را تکمیل کنید.'
                : 'Enter your height and current weight to calculate exact body fat percentage, BMR, daily calories, and BMI.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => openAnalysisSheet()}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-stone-950 font-black text-[12.5px] flex items-center gap-2 shadow-sm hover:scale-[1.02] active:scale-[0.98] cursor-pointer transition-all shrink-0"
          >
            <Icon name="sparkles" style={{ fontSize: 14 }} />
            <span>{isFa ? 'تکمیل مشخصات و فعال‌سازی' : 'Complete Profile'}</span>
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
    <div className="w-full rounded-[28px] p-4 sm:p-6 bg-[var(--surface-card)] border border-[var(--sep)] shadow-xs mb-5 text-start relative overflow-hidden transition-all">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-4 border-b border-[var(--sep)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h2 className="text-[16px] sm:text-[17px] font-black text-[var(--label)] m-0 leading-tight">
              {isFa ? 'کارنامه آنالیز جامع بدن و متابولیسم' : 'Comprehensive Body & Metabolic Report'}
            </h2>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              {isFa ? 'رایگان' : 'Free'}
            </span>
          </div>
          <p className="text-[11.5px] text-[var(--label-3)] mt-1 m-0 leading-relaxed">
            {isFa
              ? 'تحلیل هوشمند فرم بدنی و کالری؛ به‌روزرسانی خودکار هر ۳ هفته با رکوردهای وزنی جدید'
              : 'Auto-updated every 3 weeks based on weigh-ins. Advanced AI analytics.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => setIsExpanded(prev => !prev)}
            className="px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] font-bold text-[11.5px] flex items-center gap-1.5 hover:bg-[var(--surface-3)] active:scale-95 cursor-pointer transition-all shadow-2xs"
            title={isExpanded ? (isFa ? 'بستن جزییات' : 'Collapse') : (isFa ? 'مشاهده جزییات' : 'Expand')}
          >
            <Icon name={isExpanded ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 13 }} />
            <span>{isExpanded ? (isFa ? 'جمع‌کردن' : 'Collapse') : (isFa ? 'مشاهده کامل' : 'Expand')}</span>
          </button>

          <button
            type="button"
            onClick={() => openAnalysisSheet()}
            className="px-3.5 py-1.5 rounded-xl bg-[var(--accent)] text-white font-bold text-[11.5px] flex items-center gap-1.5 shadow-2xs hover:brightness-110 active:scale-95 cursor-pointer transition-all"
          >
            <Icon name="refresh" style={{ fontSize: 13 }} />
            <span>{isFa ? 'ویرایش پرسشنامه' : 'Edit Analysis'}</span>
          </button>
        </div>
      </div>

      {/* 2. Non-Human Charismatic Biometric Avatar (Cute 3D Mascot) - Always visible */}
      <BioTitanMascot
        bmi={bmi.bmi || 22}
        bfp={bfp.bfp || 18}
        gender={profile.gender || 'female'}
        isFa={isFa}
        rateAnalysis={rateAnalysis}
      />

      {/* Accordion Collapsible Detail Section */}
      {isExpanded && (
        <div className="space-y-6 pt-2">
          {/* 3. Speedometer Gauges & Reference Tables Widget (Matching Reference Image 1) */}
          <BodyGaugesAndTablesWidget
            bmi={bmi.bmi || 24.2}
            bfp={bfp.bfp || 18.2}
            gender={profile.gender || 'male'}
            isFa={isFa}
          />

          {/* 4. Metabolism & Physiology Charts Widget (Matching Reference Image 2) */}
          <BodyMetabolismChartsWidget
            comp={comp}
            energy={energy}
            macros={macros}
            isFa={isFa}
          />

          {/* 5. Grid: وضعیت کلی مشخصات بدن (Overview Biometrics) */}
          <div className="mb-6">
            <h3 className="text-[13.5px] font-black text-[var(--label)] mb-3 flex items-center gap-2">
              <Icon name="person" style={{ fontSize: 15, color: '#0284C7' }} />
              <span>{isFa ? 'مشخصات بیومتریک و اهداف ورزشی' : 'Biometric Profile & Fitness Goals'}</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              {/* Gender */}
              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                <div className="text-[10.5px] text-[var(--label-3)] font-bold">{isFa ? 'جنسیت' : 'Gender'}</div>
                <div className="text-[14px] font-black text-[var(--label)] mt-0.5">{analysis.genderFa}</div>
              </div>

              {/* Age */}
              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                <div className="text-[10.5px] text-[var(--label-3)] font-bold">{isFa ? 'سن' : 'Age'}</div>
                <div className="text-[14px] font-black text-[var(--label)] mt-0.5 font-mono">
                  {toPersianDigits(analysis.age)} {isFa ? 'سال' : 'yrs'}
                </div>
              </div>

              {/* Height */}
              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                <div className="text-[10.5px] text-[var(--label-3)] font-bold">{isFa ? 'قد' : 'Height'}</div>
                <div className="text-[14px] font-black text-[var(--label)] mt-0.5 font-mono">
                  {toPersianDigits(analysis.heightCm)} {isFa ? 'سانتی‌متر' : 'cm'}
                </div>
              </div>

              {/* Weight */}
              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                <div className="text-[10.5px] text-[var(--label-3)] font-bold">{isFa ? 'وزن فعلی' : 'Current Weight'}</div>
                <div className="text-[14px] font-black text-amber-500 mt-0.5 font-mono">
                  {toPersianDigits(analysis.weightKg)} {isFa ? 'کیلو' : 'kg'}
                </div>
              </div>

              {/* Target Weight */}
              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                <div className="text-[10.5px] text-[var(--label-3)] font-bold">{isFa ? 'وزن هدف' : 'Target Weight'}</div>
                <div className="text-[14px] font-black text-emerald-500 mt-0.5 font-mono">
                  {toPersianDigits(analysis.targetWeightKg)} {isFa ? 'کیلو' : 'kg'}
                </div>
              </div>

              {/* Goal */}
              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                <div className="text-[10.5px] text-[var(--label-3)] font-bold">{isFa ? 'هدف اصلی' : 'Primary Goal'}</div>
                <div className="text-[13px] font-black text-[var(--label)] mt-0.5 truncate">{goalLabel}</div>
              </div>

              {/* Focus Muscles */}
              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                <div className="text-[10.5px] text-[var(--label-3)] font-bold">{isFa ? 'عضلات هدف' : 'Target Muscles'}</div>
                <div className="text-[13px] font-black text-[var(--label)] mt-0.5 truncate">{muscleText}</div>
              </div>

              {/* Time to Goal */}
              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                <div className="text-[10.5px] text-[var(--label-3)] font-bold">{isFa ? 'مدت تا هدف' : 'Time to Goal'}</div>
                <div className="text-[13px] font-black text-[#0284C7] mt-0.5">{forecast.labelFa}</div>
              </div>
            </div>
          </div>

          {/* 6. توصیه‌های شخصی‌سازی شده شما */}
          <div className="space-y-3">
            <h3 className="text-[13.5px] font-black text-[var(--label)] flex items-center gap-2">
              <Icon name="check" style={{ fontSize: 14, color: '#10B981' }} />
              <span>{isFa ? 'توصیه‌های اختصاصی شما' : 'Personalized Recommendations'}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Calorie Intake */}
              <div className="p-4 rounded-2xl bg-[var(--surface-2)]/60 border border-black/5 dark:border-white/5 space-y-1">
                <div className="text-[11px] text-[var(--label-3)] font-bold">{isFa ? 'کالری مورد نیاز' : 'Target Calories'}</div>
                <div className="text-[20px] font-black text-amber-500 font-mono">
                  {toPersianDigits(energy.tci)} <span className="text-[12px] font-bold">{isFa ? 'کالری/روز' : 'kcal/day'}</span>
                </div>
                <div className="text-[10.5px] text-[var(--label-2)]">{energy.goalTextFa}</div>
              </div>

              {/* LBM / Muscle Mass */}
              <div className="p-4 rounded-2xl bg-[var(--surface-2)]/60 border border-black/5 dark:border-white/5 space-y-1">
                <div className="text-[11px] text-[var(--label-3)] font-bold">{isFa ? 'جرم بدون چربی بدن' : 'Lean Body Mass'}</div>
                <div className="text-[20px] font-black text-emerald-500 font-mono">
                  {toPersianDigits(comp.lbmKg)} <span className="text-[12px] font-bold">{isFa ? 'کیلوگرم' : 'kg'}</span>
                </div>
                <div className="text-[10.5px] text-[var(--label-2)]">{isFa ? 'عضلات، استخوان، اندام‌ها و آب بدن' : 'Muscles, organs & hydration'}</div>
              </div>

              {/* Water Requirement */}
              <div className="p-4 rounded-2xl bg-[var(--surface-2)]/60 border border-black/5 dark:border-white/5 space-y-1">
                <div className="text-[11px] text-[var(--label-3)] font-bold">{isFa ? 'آب مورد نیاز روزانه' : 'Daily Water Need'}</div>
                <div className="text-[20px] font-black text-[#0284C7] font-mono">
                  {toPersianDigits(water.ml)} <span className="text-[12px] font-bold">{isFa ? 'میلی‌لیتر' : 'ml'}</span>
                </div>
                <div className="text-[10.5px] text-[var(--label-2)]">
                  {toPersianDigits(water.ruleFa)} ({isFa ? `تقریباً ${toPersianDigits(water.glasses)} لیوان` : `~${water.glasses} glasses`})
                </div>
              </div>
            </div>

            {/* Goal Schedule Plan */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-400/15 via-orange-400/10 to-[#0284C7]/15 border border-amber-400/30 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-[12px] font-black text-[var(--label)]">
                  {isFa ? 'برنامه رسیدن به هدف وزنی' : 'Weight Goal Timeline'}
                </div>
                <div className="text-[11px] text-[var(--label-2)]">
                  {forecast.reached
                    ? (isFa ? 'تبریک! شما در محدوده وزن هدف خود قرار دارید.' : 'You have reached your goal weight!')
                    : (isFa ? `${toPersianDigits(forecast.deltaKg)} کیلوگرم فاصله تا هدف با ریتم پایدار` : `${forecast.deltaKg} kg to goal`)}
                </div>
              </div>

              <div className="text-end shrink-0">
                <div className="text-[15px] font-black text-amber-500 font-mono">
                  {forecast.reached ? (isFa ? 'به هدف رسیدید' : 'Goal Met') : toPersianDigits(forecast.labelFa)}
                </div>
                <div className="text-[10px] text-[var(--label-3)]">
                  {isFa ? `کالری روزانه: ${toPersianDigits(energy.tci)}` : `${energy.tci} kcal`}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
