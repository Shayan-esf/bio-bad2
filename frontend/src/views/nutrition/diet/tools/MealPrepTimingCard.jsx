import { useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  DEFAULT_MEAL_TIMING,
  MEAL_TIMING_SLOTS,
  DEFAULT_PREP_CHECKLIST,
  buildPrepTasksFromPlan,
} from '@domains/nutrition/lib/diet/diet-tools-model.js'

export default function MealPrepTimingCard({
  timing,
  checklist,
  plan,
  currentDayIdx = 0,
  isFa = true,
  onUpdateTiming = () => {},
  onUpdateChecklist = () => {},
}) {
  const [expanded, setExpanded] = useState(false)
  const [newTaskText, setNewTaskText] = useState('')

  const activeTiming = useMemo(
    () => ({ ...DEFAULT_MEAL_TIMING, ...(timing || {}) }),
    [timing]
  )
  const activeChecklist = useMemo(
    () => (Array.isArray(checklist) && checklist.length > 0 ? checklist : DEFAULT_PREP_CHECKLIST),
    [checklist]
  )

  const doneCount = useMemo(() => activeChecklist.filter(t => t.done).length, [activeChecklist])
  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

  const handleTimeChange = (slotKey, value) => {
    onUpdateTiming({ ...activeTiming, [slotKey]: value })
  }

  const handleToggleTask = taskId => {
    const next = activeChecklist.map(t => (t.id === taskId ? { ...t, done: !t.done } : t))
    onUpdateChecklist(next)
  }

  const handleDeleteTask = taskId => {
    const next = activeChecklist.filter(t => t.id !== taskId)
    onUpdateChecklist(next)
  }

  const handleAddTask = e => {
    e.preventDefault()
    const text = newTaskText.trim()
    if (!text) return
    const next = [
      ...activeChecklist,
      { id: `prep_${Date.now()}`, text, done: false },
    ]
    onUpdateChecklist(next)
    setNewTaskText('')
  }

  const handleGenerateFromPlan = () => {
    const generated = buildPrepTasksFromPlan(plan, currentDayIdx, 3)
    if (generated.length === 0) return
    onUpdateChecklist(generated)
  }

  return (
    <div
      className="card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 text-start shadow-sm transition-all"
      data-tone="emerald"
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => setExpanded(v => !v)}
        aria-expanded={expanded}
        className="w-full cursor-pointer text-start"
      >
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
              <IllustratedIcon name="dietMealPrep" size={36} />
            </span>
            <div className="flex min-w-0 flex-col items-start gap-1">
              <strong className="text-sm font-black leading-snug text-[var(--label)]">
                {isFa ? 'آماده‌سازی و زمان‌بندی وعده‌ها' : 'Meal prep & timing'}
              </strong>
              <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[10.5px] font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                {fmt(doneCount)}/{fmt(activeChecklist.length)}
              </span>
            </div>
          </div>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
            <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={16} />
          </span>
        </div>
        <p className="mb-0 mt-2.5 text-xs leading-6 text-[var(--label-2)]">
          {isFa
            ? 'ساعت وعده‌های حول تمرین و چک‌لیست آماده‌سازی ۲ تا ۳ روز آینده'
            : 'Workout meal timing and 2–3 day prep checklist'}
        </p>
      </button>

      {expanded && (
        <div className="mt-4 space-y-4 border-t border-emerald-500/12 pt-3.5">
          {/* Meal Timing Grid */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-[var(--label-2)]">
                {isFa ? 'زمان‌بندی وعده‌ها (به‌ویژه پیش و پس از تمرین)' : 'Meal schedule (pre & post workout)'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {MEAL_TIMING_SLOTS.map(slot => (
                <label
                  key={slot.key}
                  className={`block rounded-2xl border px-2.5 py-2 ${
                    slot.accent
                      ? 'border-emerald-500/30 bg-emerald-500/[0.07]'
                      : 'border-[var(--sep)] bg-[var(--surface-2)]'
                  }`}
                >
                  <span className={`block text-[10.5px] font-extrabold ${
                    slot.accent ? 'text-emerald-700 dark:text-emerald-300' : 'text-[var(--label-2)]'
                  }`}>
                    {isFa ? slot.labelFa : slot.labelEn}
                  </span>
                  <input
                    type="time"
                    value={activeTiming[slot.key] || ''}
                    onChange={e => handleTimeChange(slot.key, e.target.value)}
                    className="mt-1 w-full bg-transparent text-xs font-black tabular-nums text-[var(--label)] outline-none"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* 2-3 Day Prep Checklist */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold text-[var(--label-2)]">
                {isFa ? 'چک‌لیست آماده‌سازی ۲ تا ۳ روز آینده' : 'Next 2–3 days prep checklist'}
              </span>
              {plan && (
                <button
                  type="button"
                  onClick={handleGenerateFromPlan}
                  className="cursor-pointer rounded-xl bg-emerald-500/12 px-2.5 py-1 text-[10.5px] font-extrabold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                >
                  {isFa ? 'استخراج از ۳ روز آیندهٔ برنامه' : 'Fill from next 3 days'}
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              {activeChecklist.map(task => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleTask(task.id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-start"
                  >
                    <span
                      className={`flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        task.done
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-[var(--sep)] bg-[var(--surface-1)] text-transparent'
                      }`}
                    >
                      <Icon name="check" size={12} />
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        task.done ? 'line-through text-[var(--label-2)] opacity-70' : 'text-[var(--label)]'
                      }`}
                    >
                      {task.text}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    aria-label={isFa ? 'حذف مورد' : 'Delete task'}
                    className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--label-2)] hover:bg-rose-500/10 hover:text-rose-500"
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              ))}
            </div>

            {/* Add new prep task */}
            <form onSubmit={handleAddTask} className="mt-2.5 flex items-center gap-2">
              <input
                type="text"
                value={newTaskText}
                onChange={e => setNewTaskText(e.target.value)}
                placeholder={isFa ? 'مورد آماده‌سازی جدید اضافه کنید...' : 'Add a prep task...'}
                className="min-h-10 flex-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)] outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={!newTaskText.trim()}
                className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3 text-xs font-extrabold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Icon name="plus" size={14} />
                <span>{isFa ? 'افزودن' : 'Add'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
