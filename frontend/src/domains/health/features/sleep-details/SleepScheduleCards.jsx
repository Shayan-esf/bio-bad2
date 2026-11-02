import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function SleepScheduleCards({
  bedTime = '۲۳:۳۰',
  wakeTime = '۰۷:۱۵',
  consistencyScore = 94,
  onEditSchedule,
}) {
  const isFa = baseLang(getLang()) === 'fa'

  return (
    <div className="grid grid-cols-2 gap-3 mb-4">
      {/* 1. Bedtime Schedule Card */}
      <div
        onClick={onEditSchedule}
        className="card p-4 rounded-3xl relative overflow-hidden bg-gradient-to-br from-indigo-500/[0.08] via-[var(--surface)] to-[var(--surface)] border border-indigo-500/20 dark:border-indigo-400/20 shadow-xs cursor-pointer active:scale-[0.98] transition-all"
      >
        <div className="flex items-center justify-between mb-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Icon name="moon" style={{ fontSize: 16 }} />
          </div>
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            {isFa ? 'زمان خواب' : 'Bedtime'}
          </span>
        </div>

        <div className="text-[11.5px] font-bold text-[var(--label-2)]">
          {isFa ? 'ساعت خوابیدن' : 'Bedtime'}
        </div>
        <div className="text-[22px] font-black text-[var(--label)] mt-0.5 tracking-tight">
          {toPersianDigits(bedTime)}
        </div>

        <div className="mt-2 pt-2 border-t border-black/[0.04] dark:border-white/[0.05] text-[10.5px] font-bold text-[var(--label-2)] flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
          <span>{isFa ? 'هدف: ۲۳:۰۰' : 'Target: 23:00'}</span>
        </div>
      </div>

      {/* 2. Wake Time Schedule Card */}
      <div
        onClick={onEditSchedule}
        className="card p-4 rounded-3xl relative overflow-hidden bg-gradient-to-br from-amber-500/[0.08] via-[var(--surface)] to-[var(--surface)] border border-amber-500/20 dark:border-amber-400/20 shadow-xs cursor-pointer active:scale-[0.98] transition-all"
      >
        <div className="flex items-center justify-between mb-2">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Icon name="sun" style={{ fontSize: 16 }} />
          </div>
          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
            {isFa ? 'زمان بیداری' : 'Wake-up'}
          </span>
        </div>

        <div className="text-[11.5px] font-bold text-[var(--label-2)]">
          {isFa ? 'ساعت بیداری' : 'Wake time'}
        </div>
        <div className="text-[22px] font-black text-[var(--label)] mt-0.5 tracking-tight">
          {toPersianDigits(wakeTime)}
        </div>

        <div className="mt-2 pt-2 border-t border-black/[0.04] dark:border-white/[0.05] text-[10.5px] font-bold text-[var(--label-2)] flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          <span>{isFa ? `ثبات ریتم: ${toPersianDigits(consistencyScore)}٪` : `Regularity: ${consistencyScore}%`}</span>
        </div>
      </div>
    </div>
  )
}
