import { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  DEFAULT_CAFFEINE_DRINKS,
  calcDrinkBedtimeImpact,
} from '@domains/nutrition/lib/caffeine/caffeine.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

const PRESET_IDS = ['espresso', 'double_espresso', 'brew', 'tea_black', 'pre_workout']

export default function CaffeineQuickAddCard({
  entries = [],
  yesterdayEntries = [],
  settings,
  dayDate,
  now,
  isToday,
  isFa = true,
  onQuickAdd,
  onRepeatYesterday,
}) {
  const num = n => (isFa ? toPersianDigits(String(n)) : String(n))

  const presets = useMemo(() => {
    return PRESET_IDS.map(id => {
      const base = DEFAULT_CAFFEINE_DRINKS.find(d => d.id === id)
      if (!base) return null
      const mg = id === 'pre_workout' && settings?.preWorkoutTarget ? Number(settings.preWorkoutTarget) : base.mg
      const impact = calcDrinkBedtimeImpact(mg, now, dayDate, settings, entries)
      return {
        ...base,
        mg,
        shortLabel:
          id === 'espresso'
            ? (isFa ? 'اسپرسو' : 'Espresso')
            : id === 'double_espresso'
              ? (isFa ? 'دبل شات' : 'Double')
              : id === 'brew'
                ? (isFa ? 'قهوه دمی' : 'Brew')
                : id === 'tea_black'
                  ? (isFa ? 'چای سیاه' : 'Black Tea')
                  : (isFa ? 'پمپ تمرین' : 'Pre-Workout'),
        isSafe: impact.isSafe,
      }
    }).filter(Boolean)
  }, [entries, settings, dayDate, now, isFa])

  const canRepeatYesterday = isToday && entries.length === 0 && yesterdayEntries.length > 0

  return (
    <section className="card mb-4 p-4" aria-label={isFa ? 'ثبت سریع کافئین' : 'Quick caffeine log'}>
      <header className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="bolt" tone="coffee" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'ثبت سریع با یک لمس' : '1-Tap Quick Log'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {isFa ? 'نقطه سبز = الان برای خواب امشب ایمن است' : 'Green dot = sleep-safe right now'}
            </p>
          </div>
        </div>

        {canRepeatYesterday && onRepeatYesterday && (
          <button
            type="button"
            onClick={onRepeatYesterday}
            className="flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#A77450]/12 px-2.5 text-[11px] font-bold text-[#8A5A38] transition-colors hover:bg-[#A77450]/20 dark:text-[#DFB494]"
          >
            <Icon name="repeat" size={13} />
            <span>{isFa ? `تکرار دیروز (${num(yesterdayEntries.length)})` : `Repeat (${yesterdayEntries.length})`}</span>
          </button>
        )}
      </header>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {presets.map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => onQuickAdd(item)}
            className={`group relative flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start transition-all active:scale-[0.98] ${
              item.id === 'pre_workout'
                ? 'border-amber-500/25 bg-amber-500/[0.07] hover:bg-amber-500/[0.12]'
                : 'border-black/5 bg-(--surface-2) hover:border-[#A77450]/40 dark:border-white/5'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2">
              <div
                className={`flex size-7 shrink-0 items-center justify-center rounded-lg ${
                  item.id === 'pre_workout'
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                    : 'bg-[#A77450]/12 text-[#A77450]'
                }`}
              >
                <Icon
                  name={item.kind === 'pre_workout' ? 'dumbbell' : item.kind === 'tea' ? 'cup' : 'coffee'}
                  size={14}
                />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-extrabold text-(--label)">{item.shortLabel}</div>
                <div className="text-[10.5px] font-bold tabular-nums text-(--label-2)">+{num(item.mg)} mg</div>
              </div>
            </div>
            <span
              title={
                item.isSafe
                  ? (isFa ? 'ایمن برای خواب امشب' : 'Safe for bedtime')
                  : (isFa ? 'ممکن است خواب را به تأخیر بیندازد' : 'May affect bedtime')
              }
              className={`size-2 shrink-0 rounded-full ${item.isSafe ? 'bg-emerald-500' : 'bg-amber-500'}`}
            />
          </button>
        ))}
      </div>
    </section>
  )
}
