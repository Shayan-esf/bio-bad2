import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

// Shown when every session the week's plan asked for is already done. It deliberately carries no
// call to action: the plan is complete, so there is nothing left to start.
export default function WeekCompletePanel({ isFa }) {
  return (
    <div className="mb-4 p-4 rounded-xl bg-emerald-500/[0.08] dark:bg-emerald-500/[0.12] border border-emerald-500/25 flex items-start gap-3 text-start">
      <span className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
        <Icon name="trophy" style={{ fontSize: 17 }} />
      </span>
      <div className="min-w-0">
        <h4 className="text-sm font-black text-emerald-900 dark:text-emerald-200 m-0 leading-snug">
          {isFa ? 'همه جلسات این هفته را انجام دادی' : t('All sessions this week are done')}
        </h4>
        <p className="text-xs text-[var(--label-2)] mt-1 leading-relaxed m-0 font-medium">
          {isFa
            ? 'برنامه هفتگی‌ات کامل شد؛ دیگه تمرین بیشتری لازم نیست. استراحت کن و ریکاوری.'
            : t('Your weekly plan is complete. No more workouts are needed — rest and recover.')}
        </p>
      </div>
    </div>
  )
}