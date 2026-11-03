import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CheckinOverviewPanel({ currentCheckin, directive, coachName, setActiveTab }) {
  return (
    <div className="py-2 space-y-3">
      {/* Status Banner */}
      {currentCheckin ? (
        <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
          currentCheckin.status === 'reviewed'
            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-900 dark:text-emerald-200'
            : 'bg-amber-500/10 border-amber-500/25 text-amber-900 dark:text-amber-200'
        }`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-xl shrink-0">
              {currentCheckin.status === 'reviewed' ? '✅' : '⏳'}
            </span>
            <div className="min-w-0">
              <span className="font-black text-xs block">
                {currentCheckin.status === 'reviewed'
                  ? `ارزیابی هفته ${toPersianDigits(currentCheckin.weekNumber || 1)} تایید شد`
                  : `ارزیابی هفته ${toPersianDigits(currentCheckin.weekNumber || 1)} در صف بررسی`}
              </span>
              <span className="text-[10.5px] opacity-80 block truncate">
                {currentCheckin.submittedAt
                  ? `ثبت شده در: ${toPersianDigits(new Date(currentCheckin.submittedAt).toLocaleDateString('fa-IR'))}`
                  : 'ارسال شده برای مربی'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('quick_action')}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] shrink-0 cursor-pointer shadow-xs"
          >
            ثبت ارزیابی جدید
          </button>
        </div>
      ) : (
        <div className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-between gap-3 text-blue-900 dark:text-blue-200">
          <div className="flex items-center gap-2">
            <span className="text-lg">ℹ️</span>
            <span className="text-xs font-bold">ارزیابی این هفته هنوز ثبت نشده است.</span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('quick_action')}
            className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold text-[11px] shrink-0"
          >
            شروع ثبت
          </button>
        </div>
      )}

      {/* Coach's Feedback (if reviewed) */}
      {currentCheckin?.coachFeedback && (
        <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-black text-xs text-emerald-600 dark:text-emerald-400">
              بازخورد مربی ({coachName}):
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
              {currentCheckin.coachFeedback.planAdjustment === 'adjust_workout'
                ? 'اصلاح برنامه تمرین'
                : currentCheckin.coachFeedback.planAdjustment === 'adjust_diet'
                ? 'اصلاح رژیم غذایی'
                : currentCheckin.coachFeedback.planAdjustment === 'adjust_both'
                ? 'اصلاح تمرین و رژیم'
                : 'ادامه برنامه فعلی'}
            </span>
          </div>
          <p className="text-xs text-[var(--label)] leading-relaxed m-0">
            {currentCheckin.coachFeedback.comment || 'برنامه و پیشرفت شما مورد تایید مربی قرار گرفت.'}
          </p>
        </div>
      )}

      {/* Coach Weekly Directive / Announcement Card */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-[var(--surface-2)] to-teal-500/5 border border-emerald-500/20 space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-base">📢</span>
          <span className="font-black text-xs text-emerald-800 dark:text-emerald-300">
            ابلاغیه این هفته مربی:
          </span>
        </div>
        <p className="text-xs text-[var(--label)] leading-relaxed m-0">
          {directive?.message ||
            'لطفاً وزن ناشتای اول صبح جمعه و عکس‌های ۴ جهت را با نور یکنواخت ارسال کنید تا در صورت نیاز بار تمرینی و کالری رژیم به‌روزرسانی شود.'}
        </p>

        {directive?.requiredTasks && directive.requiredTasks.length > 0 && (
          <div className="pt-1.5 border-t border-black/5 dark:border-white/5 flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] text-[var(--label-3)] font-bold">تسک‌های الزامی:</span>
            {directive.requiredTasks.map(t => (
              <span
                key={t}
                className="text-[9.5px] font-bold px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--sep)] text-[var(--label-2)]"
              >
                {t === 't_photos' ? '📸 عکس ۴ جهته' : t === 't_metrics' ? '⚖️ وزن ناشتا' : t === 't_joints' ? '🩺 درد مفاصل' : '💤 خواب'}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Latest Recorded Metrics Chips */}
      {currentCheckin && (
        <div className="grid grid-cols-3 gap-2 text-center pt-1">
          <div className="p-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <span className="text-[10px] text-[var(--label-3)] block">آخرین وزن</span>
            <span className="font-mono font-black text-xs text-[var(--label)] mt-0.5 block">
              {toPersianDigits(currentCheckin.fastingWeightKg || 0)} kg
            </span>
          </div>
          <div className="p-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <span className="text-[10px] text-[var(--label-3)] block">کیفیت خواب</span>
            <span className="font-bold text-xs text-blue-600 mt-0.5 block">
              {currentCheckin.sleepQuality === 'excellent' ? 'عالی' : 'خوب'}
            </span>
          </div>
          <div className="p-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <span className="text-[10px] text-[var(--label-3)] block">پایبندی</span>
            <span className="font-mono font-black text-xs text-emerald-600 mt-0.5 block">
              ٪{toPersianDigits(currentCheckin.workoutAdherencePct || 95)}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}