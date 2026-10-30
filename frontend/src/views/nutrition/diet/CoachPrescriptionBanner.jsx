import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function CoachPrescriptionBanner({ plan }) {
  return (
    <div className="mb-4 p-4 rounded-3xl bg-gradient-to-br from-emerald-500/15 via-[var(--surface-1)] to-blue-500/10 border-2 border-emerald-500/35 shadow-sm space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-xl font-black border border-emerald-500/30">
            👨‍🏫
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-full bg-emerald-500/20">
                ★ رژیم اختصاصی مربی رسمی
              </span>
              <span className="text-[10.5px] text-[var(--label-3)]">
                تایید شده فدراسیون
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0 mt-0.5">
              تجویز شده توسط {plan.coachName || plan.author || 'مربی رسمی بیو پاد'}
            </h3>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-600 text-white text-[11px] font-black shadow-xs">
          <Icon name="shield" size={12} />
          <span>پروتکل رسمی فعال</span>
        </div>
      </div>

      {(plan.notes || plan.generalNotes) && (
        <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs space-y-1">
          <div className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
            <Icon name="sparkles" size={13} />
            <span>دستورالعمل و توصیه مربی به شما:</span>
          </div>
          <p className="text-[11.5px] text-[var(--label)] m-0 leading-relaxed font-medium">
            {plan.notes || plan.generalNotes}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between text-[10.5px] text-[var(--label-3)] pt-1 border-t border-black/5 dark:border-white/5">
        <span>🔒 اهداف کالری و درشت‌مغذی‌ها مستقیماً با کالری‌شمار و پرونده ورزشی شما هماهنگ شده است.</span>
        {plan.prescribedAt && (
          <span className="font-mono">تاریخ تجویز: {toPersianDigits(plan.prescribedAt.slice(0, 10))}</span>
        )}
      </div>
    </div>
  )
}
