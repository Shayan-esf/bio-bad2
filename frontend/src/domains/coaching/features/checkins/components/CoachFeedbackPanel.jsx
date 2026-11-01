import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { COACH_COMMENT_PRESETS, PLAN_ADJUSTMENT_OPTIONS } from '../constants/checkin-presets.js'

export default function CoachFeedbackPanel({
  planAdjustment,
  setPlanAdjustment,
  coachComment,
  setCoachComment,
  onSubmit,
  isSubmittingReview,
  reviewSuccessNotice,
  onOpenWorkoutBuilder,
  onOpenNutritionRx,
}) {
  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-blue-500/10 via-[var(--surface)] to-emerald-500/10 border-2 border-blue-500/25 shadow-sm space-y-3.5 text-xs">
      <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
        <div className="flex items-center gap-2">
          <span className="text-base">✍️</span>
          <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
            ثبت بازخورد، تحلیل مربی و تصمیم درباره برنامه شاگرد
          </h3>
        </div>

        {reviewSuccessNotice && (
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            {reviewSuccessNotice}
          </span>
        )}
      </div>

      {/* Plan Adjustment Recommendation */}
      <div>
        <label className="font-bold text-[11px] text-[var(--label-2)] block mb-1.5">
          تصمیم مربی درباره وضعیت برنامه هفته آینده:
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PLAN_ADJUSTMENT_OPTIONS.map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPlanAdjustment(opt.id)}
              className={`p-2.5 rounded-xl border text-start cursor-pointer transition-all flex items-center gap-2 ${
                planAdjustment === opt.id
                  ? 'bg-blue-600 text-white border-blue-600 font-bold shadow-xs'
                  : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)]'
              }`}
            >
              <span>{opt.icon}</span>
              <span className="text-[11px]">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Direct Bridge Buttons to Workout & Diet Builders */}
      {(planAdjustment === 'adjust_workout' || planAdjustment === 'adjust_both') && (
        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-base">🏋️</span>
            <div>
              <span className="font-bold text-xs text-amber-900 dark:text-amber-200 block">
                ورود مستقیم به طراح تمرین شاگرد
              </span>
              <span className="text-[10px] text-amber-800/80 dark:text-amber-300/80 block">
                اصلاح وزنه‌ها، تکرارها یا جایگزینی حرکات فشاری به دلیل آسیب
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenWorkoutBuilder}
            className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-black text-[11px] shrink-0 cursor-pointer shadow-xs"
          >
            باز کردن تمرینات ←
          </button>
        </div>
      )}

      {(planAdjustment === 'adjust_diet' || planAdjustment === 'adjust_both') && (
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-base">🥗</span>
            <div>
              <span className="font-bold text-xs text-emerald-900 dark:text-emerald-200 block">
                ورود مستقیم به تجویز رژیم غذایی شاگرد
              </span>
              <span className="text-[10px] text-emerald-800/80 dark:text-emerald-300/80 block">
                تنظیم کالری، گرم پروتئین و مکمل‌های دوره‌ای بر اساس نوسان وزن
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenNutritionRx}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] shrink-0 cursor-pointer shadow-xs"
          >
            باز کردن رژیم ←
          </button>
        </div>
      )}

      {/* Coach Feedback Textarea & Presets */}
      <div className="space-y-1.5">
        <label className="font-bold text-[11px] text-[var(--label-2)] block">
          توضیحات و پیام تفصیلی مربی به شاگرد:
        </label>

        <div className="flex flex-wrap gap-1.5">
          {COACH_COMMENT_PRESETS.map((txt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCoachComment(txt)}
              className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] text-[var(--label-2)] cursor-pointer"
            >
              پیام آماده {toPersianDigits(idx + 1)}
            </button>
          ))}
        </div>

        <textarea
          value={coachComment}
          onChange={e => setCoachComment(e.target.value)}
          placeholder="تحلیل تغییرات عضلانی، نکات خواب، رژیم و تصمیم هفته آینده..."
          rows={3}
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] resize-none outline-none focus:border-blue-500"
        />
      </div>

      {/* Approval Button */}
      <button
        type="button"
        onClick={onSubmit}
        disabled={isSubmittingReview}
        className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs cursor-pointer shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isSubmittingReview ? (
          <>
            <Icon name="refreshCw" size={14} className="animate-spin" />
            <span>در حال ثبت تاییدیه و ارسال به شاگرد...</span>
          </>
        ) : (
          <>
            <span>✓</span>
            <span>تایید رسمی ارزیابی و ارسال بازخورد به شیت شاگرد</span>
          </>
        )}
      </button>
    </div>
  )
}
