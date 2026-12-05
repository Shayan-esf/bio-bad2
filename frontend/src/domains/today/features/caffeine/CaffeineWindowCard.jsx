import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  calcDrinkBedtimeImpact,
  calcLatestSafeTime,
  formatTime24,
  DEFAULT_CAFFEINE_SETTINGS,
  DEFAULT_CAFFEINE_DRINKS,
} from '../../../nutrition/lib/caffeine/caffeine.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function CaffeineWindowCard({
  entries = [],
  settings = DEFAULT_CAFFEINE_SETTINGS,
  dayDate = new Date(),
  now = new Date(),
  onLogDrink,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [selectedIndex, setSelectedIndex] = useState(0)

  const options = useMemo(() => {
    const list = [
      DEFAULT_CAFFEINE_DRINKS.find(d => d.id === 'espresso'),
      DEFAULT_CAFFEINE_DRINKS.find(d => d.id === 'brew'),
      DEFAULT_CAFFEINE_DRINKS.find(d => d.id === 'pre_workout'),
      DEFAULT_CAFFEINE_DRINKS.find(d => d.id === 'tea_black'),
    ].filter(Boolean)
    return list.length ? list : DEFAULT_CAFFEINE_DRINKS.slice(0, 4)
  }, [])

  const selectedDrink = options[selectedIndex] || options[0]

  const impact = useMemo(
    () => calcDrinkBedtimeImpact(selectedDrink.mg, now, dayDate, settings, entries),
    [selectedDrink, now, dayDate, settings, entries]
  )

  const latestSafe = useMemo(
    () => calcLatestSafeTime(selectedDrink.mg, dayDate, settings, entries, 50),
    [selectedDrink, dayDate, settings, entries]
  )

  const isSafe = impact.isSafe
  const latestStr = latestSafe === null
    ? (isFa ? 'ظرفیت تکمیل' : 'Full')
    : latestSafe.getTime() < now.getTime()
      ? (isFa ? 'گذشته' : 'Passed')
      : formatTime24(latestSafe, isFa)

  return (
    <section className="card coffee relative mb-4 overflow-hidden p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="timer" tone="coffee" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'هنوز می‌توانی بنوشی؟' : 'Can You Still Drink?'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {isFa ? 'شبیه‌ساز اثر نوشیدنی از همین لحظه تا خواب' : 'Bedtime impact if consumed now'}
            </p>
          </div>
        </div>
        <span className="shrink-0 text-[11px] font-bold text-(--label-2)">
          {isFa ? `آخرین فرصت: ${latestStr}` : `Latest: ${latestStr}`}
        </span>
      </div>

      {/* Drink Selector Pills */}
      <div className="mb-3 grid grid-cols-4 gap-1.5">
        {options.map((opt, i) => {
          const active = i === selectedIndex
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedIndex(i)}
              className={`flex min-h-10 cursor-pointer flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-[11px] transition-colors ${
                active
                  ? 'border-[#A77450] bg-[#A77450]/12 font-black text-[#A77450]'
                  : 'border-black/5 bg-(--surface-2) font-semibold text-(--label-2) dark:border-white/5'
              }`}
            >
              <span className="max-w-full truncate">{opt.name.split(' ')[0]}</span>
              <span className="text-[9.5px] opacity-80 tabular-nums">{toPersianDigits(opt.mg)}mg</span>
            </button>
          )
        })}
      </div>

      {/* Compact Verdict + Inline Quick Log */}
      <div
        className={`flex items-center justify-between gap-2.5 rounded-xl border p-3 ${
          isSafe
            ? 'border-emerald-500/25 bg-emerald-500/[0.08]'
            : 'border-amber-500/25 bg-amber-500/[0.08]'
        }`}
      >
        <div className="min-w-0 flex-1">
          <div
            className={`text-xs font-black ${
              isSafe ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'
            }`}
          >
            {isSafe
              ? (isFa ? `ایمن برای خواب (~${toPersianDigits(impact.totalAtBed)}mg در خواب)` : `Safe (~${impact.totalAtBed}mg at bed)`)
              : (isFa ? `تداخل با خواب (~${toPersianDigits(impact.totalAtBed)}mg در خواب)` : `Sleep risk (~${impact.totalAtBed}mg at bed)`)}
          </div>
          <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
            {isSafe
              ? (isFa ? 'زیر آستانه ۵۰mg در ساعت خواب می‌ماند.' : 'Stays under 50mg at bedtime.')
              : (isFa ? 'بالای آستانه ۵۰mg — بهتر است به فردا موکول شود.' : 'Above 50mg — consider saving for tomorrow.')}
          </p>
        </div>

        {onLogDrink && (
          <button
            type="button"
            onClick={() => onLogDrink(selectedDrink)}
            className="flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#A77450] px-3 text-[11px] font-black text-white hover:bg-[#926242]"
          >
            <Icon name="plus" size={12} />
            <span>{isFa ? 'ثبت' : 'Log'}</span>
          </button>
        )}
      </div>
    </section>
  )
}
