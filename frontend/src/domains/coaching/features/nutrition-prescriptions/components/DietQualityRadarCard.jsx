import React, { useMemo } from 'react'
import { calculateRegimenQualityMetrics } from '../../../../nutrition/lib/diet/diet-service.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function DietQualityRadarCard({ dayRegimen, compact = false }) {
  const metrics = useMemo(() => {
    return calculateRegimenQualityMetrics(dayRegimen)
  }, [dayRegimen])

  const {
    avgGi,
    giCategory,
    giLabelFa,
    totalFiber,
    fiberScore,
    totalSodium,
    sodiumScore,
    proteinEnergyRatio,
    proteinRatioScore,
  } = metrics

  const giColor = giCategory === 'low'
    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    : giCategory === 'medium'
    ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20'
    : 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20'

  const fiberColor = fiberScore === 'optimal'
    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    : fiberScore === 'moderate'
    ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20'
    : 'text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20'

  const sodiumColor = sodiumScore === 'optimal'
    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    : sodiumScore === 'elevated'
    ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20'
    : 'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20'

  const proteinColor = proteinRatioScore === 'elite'
    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    : proteinRatioScore === 'athletic'
    ? 'text-teal-600 dark:text-teal-400 bg-teal-500/10 border-teal-500/20'
    : 'text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20'

  return (
    <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-emerald-500/5 via-teal-500/5 to-blue-500/5 border border-emerald-500/20 space-y-3 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-base sm:text-lg">🎯</span>
          <span className="text-xs sm:text-sm font-black text-[var(--label)]">
            رادار کیفیت تغذیه ورزشی و کاندیشنینگ روز
          </span>
        </div>
        <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
          آنالیز پیشرفته
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
        {/* Metric 1: Protein Energy Density */}
        <div className={`p-2.5 rounded-xl border flex flex-col justify-between ${proteinColor}`}>
          <div className="text-[10.5px] font-bold text-[var(--label-2)] flex items-center justify-between">
            <span>تراکم پروتئین</span>
            <span>⚡</span>
          </div>
          <div className="mt-1">
            <div className="text-base sm:text-lg font-black font-mono">
              {toPersianDigits(proteinEnergyRatio)}٪
            </div>
            <div className="text-[10px] font-bold mt-0.5">
              {proteinRatioScore === 'elite' ? 'عالی (>۳۵٪ مسابقه‌ای)' : proteinRatioScore === 'athletic' ? 'ایده‌آل ورزشی' : 'استاندارد'}
            </div>
          </div>
        </div>

        {/* Metric 2: Glycemic Index */}
        <div className={`p-2.5 rounded-xl border flex flex-col justify-between ${giColor}`}>
          <div className="text-[10.5px] font-bold text-[var(--label-2)] flex items-center justify-between">
            <span>شاخص گلایسمیک (GI)</span>
            <span>🌾</span>
          </div>
          <div className="mt-1">
            <div className="text-base sm:text-lg font-black font-mono">
              {toPersianDigits(avgGi)}
            </div>
            <div className="text-[10px] font-bold mt-0.5 truncate">
              {giLabelFa}
            </div>
          </div>
        </div>

        {/* Metric 3: Fiber */}
        <div className={`p-2.5 rounded-xl border flex flex-col justify-between ${fiberColor}`}>
          <div className="text-[10.5px] font-bold text-[var(--label-2)] flex items-center justify-between">
            <span>فیبر غذایی</span>
            <span>🥗</span>
          </div>
          <div className="mt-1">
            <div className="text-base sm:text-lg font-black font-mono">
              {toPersianDigits(totalFiber)}g
            </div>
            <div className="text-[10px] font-bold mt-0.5">
              {fiberScore === 'optimal' ? 'عالی (سیری کامل)' : fiberScore === 'moderate' ? 'مطلوب' : 'نیاز به افزایش'}
            </div>
          </div>
        </div>

        {/* Metric 4: Sodium */}
        <div className={`p-2.5 rounded-xl border flex flex-col justify-between ${sodiumColor}`}>
          <div className="text-[10.5px] font-bold text-[var(--label-2)] flex items-center justify-between">
            <span>سدیم روز</span>
            <span>🧂</span>
          </div>
          <div className="mt-1">
            <div className="text-base sm:text-lg font-black font-mono">
              {toPersianDigits(totalSodium)} mg
            </div>
            <div className="text-[10px] font-bold mt-0.5">
              {sodiumScore === 'optimal' ? 'کنترل‌شده (بدون احتباس)' : sodiumScore === 'elevated' ? 'متوسط' : 'بالا'}
            </div>
          </div>
        </div>
      </div>

      {!compact && (
        <div className="text-[10.5px] text-[var(--label-2)] flex items-center gap-1.5 pt-0.5">
          <span className="text-emerald-500">💡</span>
          <span>
            {proteinEnergyRatio >= 35
              ? 'تراکم پروتئین عالی برای حفظ بافت عضلانی در کات مسابقه‌ای.'
              : avgGi <= 55
              ? 'پایداری سطح انسولین با کربوهیدرات‌های کم‌گلایسمیک موجب چربی‌سوزی بهینه و عدم خستگی حین تمرین می‌شود.'
              : 'پیشنهاد: افزودن منابع فیبر (جو دوسر پرک یا سبزیجات) به ثبات انرژی کمک می‌کند.'}
          </span>
        </div>
      )}
    </div>
  )
}
