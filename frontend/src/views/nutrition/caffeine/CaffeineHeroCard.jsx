import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatTime24, SLEEP_THRESHOLD_MG } from '@domains/nutrition/lib/caffeine/caffeine.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import CaffeineCupSvg from '@domains/today/features/caffeine/CaffeineCupSvg.jsx'

export function CaffeineHeroCard({
  daySummary,
  clearance,
  cutoffStr,
  isWindowOpen,
  selectedIso,
  today,
  isToday: isTodayProp,
  isFa = true,
  compact = false,
  onOpenLog,
  onOpenSettings,
}) {
  const isToday = typeof isTodayProp === 'boolean' ? isTodayProp : selectedIso === today
  const isBedSafe = daySummary.remainingAtBed <= SLEEP_THRESHOLD_MG

  if (compact) {
    return (
      <section className="card coffee mb-4 p-4">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <CardIcon name="coffee" tone="coffee" size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="m-0 truncate text-base font-black tabular-nums text-(--label)">
                  {toPersianDigits(daySummary.totalMg)} / {toPersianDigits(daySummary.goal)} mg
                </h2>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                    isBedSafe
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {isBedSafe
                    ? (isFa ? 'خواب ایمن' : 'Sleep safe')
                    : (isFa ? `خواب ~${toPersianDigits(daySummary.remainingAtBed)}mg` : `Bed ~${daySummary.remainingAtBed}mg`)}
                </span>
              </div>
              <p className="m-0 mt-1 truncate text-[11px] text-(--label-2)">
                {isFa
                  ? `کات‌آف: ${cutoffStr} · در خون الان: ~${toPersianDigits(daySummary.currentMg)} mg`
                  : `Cutoff: ${cutoffStr} · Active now: ~${daySummary.currentMg} mg`}
              </p>
            </div>
          </div>

          <span className="shrink-0 text-sm font-black tabular-nums text-[#A77450]">
            {toPersianDigits(daySummary.goalPct)}٪
          </span>
        </div>

        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(100, daySummary.goalPct)}%`,
              background: daySummary.isOverGoal
                ? '#d97706'
                : 'linear-gradient(90deg, #A77450, #C4916B)',
            }}
          />
        </div>
      </section>
    )
  }

  return (
    <section className="card coffee relative mb-4 overflow-hidden p-4">
      {/* Top Row */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-(--label-2)">
              {isToday
                ? (isFa ? 'کافئین امروز' : 'Today Intake')
                : (isFa ? 'کافئین این روز' : 'Day Intake')}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                isWindowOpen
                  ? 'bg-[#A77450]/12 text-[#8f5f3e] dark:text-[#d7a47e]'
                  : 'bg-purple-500/12 text-purple-700 dark:text-purple-300'
              }`}
            >
              {isWindowOpen
                ? (isFa ? `پنجره باز تا ${cutoffStr}` : `Open until ${cutoffStr}`)
                : (isFa ? 'پنجرهٔ مجاز بسته شد' : 'Cutoff passed')}
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-[36px] font-black leading-none tracking-tight tabular-nums text-[#A77450]">
              {toPersianDigits(daySummary.totalMg)}
            </span>
            <span className="text-sm font-bold text-[#A77450]/80">mg</span>
            <span className="ms-1 text-xs font-bold text-(--label-2) tabular-nums">
              ({toPersianDigits(daySummary.goalPct)}٪)
            </span>
          </div>

          <div className="mt-1.5 text-[11px] font-semibold text-(--label-2)">
            {daySummary.isOverGoal
              ? (isFa
                  ? `${toPersianDigits(daySummary.totalMg - daySummary.goal)} mg بالاتر از سقف روزانه`
                  : `+${daySummary.totalMg - daySummary.goal}mg over daily cap`)
              : (isFa
                  ? `${toPersianDigits(Math.max(0, daySummary.goal - daySummary.totalMg))} mg تا سقف روزانه`
                  : `${Math.max(0, daySummary.goal - daySummary.totalMg)}mg remaining to cap`)}
          </div>
        </div>

        <CaffeineCupSvg size={92} />
      </div>

      {/* Progress Bar */}
      <div className="mt-3">
        <div className="h-2 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.min(100, daySummary.goalPct)}%`,
              background: daySummary.isOverGoal
                ? '#d97706'
                : 'linear-gradient(90deg, #A77450, #C4916B)',
            }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px]">
          <span className="text-(--label-2)">
            {clearance && !clearance.isAlreadyClear && isToday
              ? (isFa
                  ? `پاکسازی تا زیر ۵۰mg: ساعت ${formatTime24(clearance.clearanceDate, true)}`
                  : `Below 50mg by ${formatTime24(clearance.clearanceDate, false)}`)
              : (isFa ? 'غلظت فعلی در محدودهٔ ایمن خواب' : 'Currently in sleep-safe range')}
          </span>
          <button
            type="button"
            onClick={onOpenSettings}
            className="cursor-pointer border-0 bg-transparent p-0 text-[11px] font-bold text-[#A77450] hover:underline"
          >
            {isFa ? `سقف: ${toPersianDigits(daySummary.goal)} mg` : `Cap: ${daySummary.goal} mg`}
          </button>
        </div>
      </div>

      {/* 3-Column Metrics Strip */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-black/5 bg-(--surface-2) p-2.5 dark:border-white/5">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'فعال در خون' : 'Active Now'}
          </div>
          <div className="mt-0.5 text-sm font-black tabular-nums text-[#A77450]">
            {toPersianDigits(daySummary.remainingNow ?? daySummary.currentMg ?? 0)} mg
          </div>
        </div>
        <div className="rounded-xl border border-black/5 bg-(--surface-2) p-2.5 dark:border-white/5">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'پایان پنجره' : 'Cutoff'}
          </div>
          <div className="mt-0.5 text-sm font-black tabular-nums text-(--label)">
            {cutoffStr}
          </div>
        </div>
        <div className="rounded-xl border border-black/5 bg-(--surface-2) p-2.5 dark:border-white/5">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'مانده در خواب' : 'At Bedtime'}
          </div>
          <div
            className={`mt-0.5 text-sm font-black tabular-nums ${
              isBedSafe ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            {toPersianDigits(daySummary.remainingAtBed)} mg
          </div>
        </div>
      </div>

      {/* Primary Action */}
      <button
        type="button"
        onClick={onOpenLog}
        className="mt-3.5 flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#A77450] px-4 text-xs font-black text-white shadow-sm transition-colors hover:bg-[#926242] active:scale-[0.99]"
      >
        <Icon name="plus" size={16} />
        <span>{isFa ? 'ثبت مصرف کافئین (با زمان و نوع دقیق)' : 'Log Caffeine Intake'}</span>
      </button>
    </section>
  )
}

export default CaffeineHeroCard
