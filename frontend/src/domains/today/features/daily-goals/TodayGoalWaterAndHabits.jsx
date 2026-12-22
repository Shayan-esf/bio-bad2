import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { CARD } from './TodayGoalWidgets.jsx'

const fa = v => toPersianDigits(v)

export function TodayGoalWaterCard({ waterPct, currentWaterMl, targetWaterMl, onAddWater }) {
  return (
    <div id="today-goal-water" className={`${CARD} scroll-mt-3 space-y-3`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-xl flex items-center justify-center bg-blue-500/15 text-blue-600 dark:text-blue-400 shrink-0">
            <IllustratedIcon name="drop" size={28} />
          </span>
          <div className="min-w-0">
            <span className="text-sm font-bold text-[var(--label)] block">مصرف آب (محاسبه داینامیک)</span>
            <span className="text-[11px] text-[var(--label-3)] block">بر مبنای وزن و فعالیت ورزشی</span>
          </div>
        </div>

        <span className="text-xs font-black font-mono text-blue-600 dark:text-blue-400 tabular-nums shrink-0 whitespace-nowrap">
          {fa(waterPct)}٪
        </span>
      </div>

      <div className="flex items-baseline justify-between gap-2 text-[11px] tabular-nums">
        <span className="font-black text-sm text-blue-600 dark:text-blue-400 font-mono whitespace-nowrap">
          {fa(currentWaterMl)} / {fa(targetWaterMl)} م‌ل
        </span>
        <span className="text-[var(--label-3)]">
          هدف هیدراتاسیون امروز
        </span>
      </div>

      <div className="w-full bg-black/[0.07] dark:bg-white/10 h-2.5 rounded-full overflow-hidden">
        <motion.div
          className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, waterPct)}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>

      <p className="text-[11px] text-[var(--label-3)] leading-relaxed">
        هدف هیدراتاسیون از وزن بدن، سطح فعالیت و تمرین امروز محاسبه می‌شود و با هر ثبت به‌روز می‌ماند.
      </p>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onAddWater(250, 'یک لیوان')}
          aria-label="ثبت یک لیوان آب، ۲۵۰ میلی‌لیتر"
          className="py-1.5 px-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 active:scale-95 text-blue-700 dark:text-blue-300 flex flex-col items-center justify-center gap-0.5 leading-tight transition-all border border-blue-500/20"
        >
          <span className="flex items-center gap-1 text-[11px] font-bold whitespace-nowrap">
            <IllustratedIcon name="cup" size={19} />
            + یک لیوان
          </span>
          <span className="text-[10px] font-medium tabular-nums opacity-80 whitespace-nowrap">۲۵۰ م‌ل</span>
        </button>
        <button
          type="button"
          onClick={() => onAddWater(500, 'یک بطری')}
          aria-label="ثبت یک بطری آب، ۵۰۰ میلی‌لیتر"
          className="py-1.5 px-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 active:scale-95 text-blue-700 dark:text-blue-300 flex flex-col items-center justify-center gap-0.5 leading-tight transition-all border border-blue-500/20"
        >
          <span className="flex items-center gap-1 text-[11px] font-bold whitespace-nowrap">
            <IllustratedIcon name="droplets" size={19} />
            + بطری ورزشی
          </span>
          <span className="text-[10px] font-medium tabular-nums opacity-80 whitespace-nowrap">۵۰۰ م‌ل</span>
        </button>
      </div>
    </div>
  )
}

export function TodayGoalCustomHabitsCard({
  pillars,
  showAddHabit,
  setShowAddHabit,
  newHabitLabel,
  setNewHabitLabel,
  onCreateHabit,
  onToggleHabit,
  onRemoveHabit,
}) {
  const customHabits = pillars.filter(p => p.isCustom)
  return (
    <div id="today-goal-habits" className={`${CARD} scroll-mt-3 space-y-2.5`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-xl flex items-center justify-center bg-blue-500/15 text-blue-600 dark:text-blue-400 shrink-0">
            <IllustratedIcon name="dailyHabits" size={28} />
          </span>
          <div className="min-w-0">
            <span className="text-sm font-bold text-[var(--label)] block truncate">عادات سفارشی کاربر</span>
            <span className="text-[11px] text-[var(--label-3)] block">عادت‌های شخصی‌سازی‌شده امروز</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddHabit(v => !v)}
          className="shrink-0 text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-bold flex items-center gap-1"
        >
          <Icon name={showAddHabit ? 'minus' : 'plus'} size={14} />
          {showAddHabit ? 'انصراف' : 'افزودن عادت'}
        </button>
      </div>

      <AnimatePresence>
        {showAddHabit ? (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={onCreateHabit}
            className="flex items-center gap-2 overflow-hidden"
          >
            <input
              type="text"
              value={newHabitLabel}
              onChange={e => setNewHabitLabel(e.target.value)}
              placeholder="عنوان عادت (مثلاً: مصرف ویتامین یا کشش)"
              className="flex-1 min-w-0 bg-[var(--surface-1)] text-[var(--label)] text-xs rounded-xl px-3 py-2 border border-black/10 dark:border-white/10 outline-none focus:border-blue-500"
              autoFocus
            />
            <button
              type="submit"
              disabled={!newHabitLabel.trim()}
              className="shrink-0 px-3 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors"
            >
              ثبت
            </button>
          </motion.form>
        ) : null}
      </AnimatePresence>

      <div className="space-y-2">
        {customHabits.length === 0 ? (
          <p className="text-[11px] text-[var(--label-3)] text-center py-1 leading-relaxed">
            هنوز عادت سفارشی ثبت نکرده‌اید. با «افزودن عادت» موارد دلخواه مثل مکمل یا کشش را اضافه کنید.
          </p>
        ) : (
          customHabits.map(habit => (
            <div key={habit.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[var(--surface-1)]/70 dark:bg-black/20 border border-black/5 dark:border-white/5">
              <button
                type="button"
                onClick={() => onToggleHabit(habit.id)}
                className="flex items-center gap-2.5 flex-1 min-w-0 text-start"
              >
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    habit.done
                      ? 'bg-emerald-500 text-white'
                      : 'border border-black/15 dark:border-white/20 text-transparent'
                  }`}
                >
                  <Icon name="check" size={14} />
                </span>
                <span
                  className={`text-xs font-semibold truncate ${
                    habit.done ? 'line-through text-[var(--label-3)]' : 'text-[var(--label)]'
                  }`}
                >
                  {habit.labelFa}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onRemoveHabit(habit.id, habit.labelFa)}
                className="text-[var(--label-3)] hover:text-red-500 p-1 transition-colors shrink-0"
                title="حذف عادت"
                aria-label={`حذف عادت ${habit.labelFa}`}
              >
                <Icon name="trash" size={14} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
