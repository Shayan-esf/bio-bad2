import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  calculateEatingPatternScore,
  calculateWellbeingScore,
  calculateEatingSafetyScore,
} from '../../lib/eating-assessment/eating-assessment-model.js'

export default function EatingAssessmentReportModal({
  assessmentData = {},
  profileGoal = 'کاهش وزن سالم',
  motivationScore = 9,
  onClose,
  onGoHome,
}) {
  const patternScore = calculateEatingPatternScore(assessmentData.pattern || {})
  const wellbeingScore = calculateWellbeingScore(assessmentData.wellbeing || {})
  const safetyScore = calculateEatingSafetyScore(assessmentData.safety || {})

  return (
    <div className="w-full max-w-xl mx-auto p-4 sm:p-6 space-y-4 select-none" dir="rtl">
      {/* 1. Top Success Banner */}
      <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 p-4 flex items-center justify-between shadow-sm">
        <span className="text-[15px] font-black text-emerald-800 dark:text-emerald-200">
          ثبت‌نام و ارزیابی انجام شد.
        </span>
        <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300 flex items-center justify-center border border-emerald-300 dark:border-emerald-700">
          <Icon name="check" style={{ fontSize: 16 }} />
        </div>
      </div>

      {/* 2. Goal & Motivation Stat Cards */}
      <div className="grid grid-cols-2 gap-3">
        {/* Goal Card */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[12px] font-bold text-slate-400 dark:text-slate-500">
            هدف شما
          </span>
          <div className="mt-2 text-[16px] sm:text-[17px] font-black text-slate-900 dark:text-slate-100 truncate">
            {profileGoal || 'کاهش وزن سالم'}
          </div>
        </div>

        {/* Motivation Card */}
        <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between shadow-sm">
          <span className="text-[12px] font-bold text-slate-400 dark:text-slate-500">
            انگیزه شما
          </span>
          <div className="mt-2 text-[16px] sm:text-[17px] font-black text-teal-700 dark:text-teal-400 flex items-baseline gap-1">
            <span>{toPersianDigits(motivationScore || 9)}</span>
            <span className="text-xs font-bold text-slate-400">از ۱۰</span>
          </div>
        </div>
      </div>

      {/* 3. Base Evaluation Results Section */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3.5 shadow-sm">
        <div className="text-[12px] font-bold text-slate-400 dark:text-slate-500 mb-1">
          نتایج ارزیابی پایه
        </div>

        {/* Card 1: Overeating Control */}
        <div className="rounded-xl border border-slate-200/70 dark:border-white/10 bg-slate-50/60 dark:bg-slate-800/40 p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h4 className="text-[15px] font-black text-slate-900 dark:text-slate-100">
                کنترل پرخوری
              </h4>
              <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                این بخش نشان می‌دهد چقدر در موقعیت‌های مختلف (مثل استرس، مهمانی یا فشار اطرافیان) به کنترل غذا خوردن خود اطمینان دارید. درصد بالاتر یعنی اطمینان بیشتر.
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0 border border-teal-200 dark:border-teal-800/50">
              <Icon name="target" style={{ fontSize: 18 }} />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-200/50 dark:border-white/5">
            <span className="text-xs font-bold text-slate-400">نتیجه</span>
            <span className="text-xl font-black text-teal-700 dark:text-teal-400">
              {toPersianDigits(patternScore.percentage)}٪
            </span>
          </div>
        </div>

        {/* Card 2: Well-being */}
        <div className="rounded-xl border border-slate-200/70 dark:border-white/10 bg-slate-50/60 dark:bg-slate-800/40 p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h4 className="text-[15px] font-black text-slate-900 dark:text-slate-100">
                بهزیستی
              </h4>
              <p className="text-[12px] leading-relaxed text-slate-500 dark:text-slate-400">
                حال عمومی و بهزیستی شما در دو هفته اخیر. درصد بالاتر یعنی احساس شادابی و انرژی بیشتری داشته‌اید.
              </p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-800/50">
              <Icon name="sun" style={{ fontSize: 18 }} />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-200/50 dark:border-white/5">
            <span className="text-xs font-bold text-slate-400">نتیجه</span>
            <span className="text-xl font-black text-emerald-700 dark:text-emerald-400">
              {toPersianDigits(wellbeingScore.percentage)}٪
            </span>
          </div>
        </div>

        {/* Safety Note if applicable */}
        {safetyScore.isRisk && (
          <div className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-950/30 p-3 flex items-center gap-2.5 text-xs text-rose-700 dark:text-rose-300">
            <Icon name="alertCircle" style={{ fontSize: 16 }} className="shrink-0 text-rose-500" />
            <span>نیاز به مراقبت در الگوهای غذا خوردن گزارش شد. برنامه شما با ملاحظات ویژه تنظیم می‌شود.</span>
          </div>
        )}
      </div>

      {/* 4. Daily Tasks Section */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm space-y-3">
        <div className="text-[12px] font-bold text-slate-400 dark:text-slate-500">
          کارهای روزانه
        </div>
        <div className="space-y-2.5">
          <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-white/5">
            <span className="text-[14px] font-bold text-slate-800 dark:text-slate-200">
              گزارش روزانه غذا را تکمیل کنید
            </span>
            <span className="w-6 h-6 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 text-xs font-black flex items-center justify-center border border-teal-200 dark:border-teal-800/40">
              ۱
            </span>
          </div>
          <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-white/5">
            <span className="text-[14px] font-bold text-slate-800 dark:text-slate-200">
              پاسخ متخصص تغذیه را بخوانید
            </span>
            <span className="w-6 h-6 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 text-xs font-black flex items-center justify-center border border-teal-200 dark:border-teal-800/40">
              ۲
            </span>
          </div>
          <div className="flex items-center justify-between py-1.5">
            <span className="text-[14px] font-bold text-slate-800 dark:text-slate-200">
              موارد موجود در برنامه امروز را کامل انجام دهید
            </span>
            <span className="w-6 h-6 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 text-xs font-black flex items-center justify-center border border-teal-200 dark:border-teal-800/40">
              ۳
            </span>
          </div>
        </div>
        <p className="text-[11.5px] text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-100 dark:border-white/5">
          متخصص تغذیه هر روز گزارش شما را می‌خواند و پاسخ می‌دهد.
        </p>
      </div>

      {/* 5. Points Bonus Badge */}
      <div className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-amber-200 via-amber-300 to-yellow-400 text-amber-950 font-black text-center text-[15px] shadow-sm border border-amber-300/60 flex items-center justify-center gap-2">
        <Icon name="sparkles" style={{ fontSize: 16 }} />
        <span>+ ۲۰۰۰ امتیاز برای تکمیل ثبت‌نام</span>
      </div>

      {/* 6. Primary Action: Go Home / Continue */}
      <button
        type="button"
        onClick={onGoHome || onClose}
        className="w-full py-3.5 px-4 rounded-xl bg-[#005c45] hover:bg-[#004d3a] text-white font-black text-[16px] text-center shadow-md active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-2"
      >
        <span>رفتن به خانه</span>
      </button>
    </div>
  )
}
