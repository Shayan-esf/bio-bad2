import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function ActiveWorkoutBanner({ isFa, nav }) {
  return (
    <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <Icon name="timer" style={{ fontSize: 16 }} className="shrink-0 text-emerald-500" />
        <span className="truncate">{isFa ? 'تمرین در حال اجرا است؛ برای ثبت ست‌ها ادامه دهید.' : t('Workout is currently in progress. Return to log sets.')}</span>
      </div>
      <span className="text-[11px] font-black underline shrink-0 cursor-pointer" onClick={() => nav('/workout')}>
        {isFa ? 'ورود به صفحه تمرین' : t('Open')}
      </span>
    </div>
  )
}
