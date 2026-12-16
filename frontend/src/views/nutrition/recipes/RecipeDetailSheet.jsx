import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { api } from '@shared/api/api.js'
import { Icon } from '@shared/ui'
import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import PortionSheetMicronutrients from '@domains/nutrition/flows/portion-sheet/PortionSheetMicronutrients.jsx'
import { DAILY_MICRONUTRIENT_TARGETS } from '@domains/nutrition/features/calories/calorie-model.js'

const SCALE_MODES = [
  { id: 'servings', label: 'تعداد پرس', unit: 'پرس', step: 0.5 },
  { id: 'targetKcal', label: 'کالری هدف', unit: 'کالری', step: 50 },
  { id: 'targetProtein', label: 'پروتئین هدف', unit: 'گرم', step: 5 },
  { id: 'targetGrams', label: 'وزن سهم', unit: 'گرم', step: 50 },
]

const MEAL_SLOTS = [
  { id: 'breakfast', label: 'صبحانه' },
  { id: 'lunch', label: 'ناهار' },
  { id: 'dinner', label: 'شام' },
  { id: 'snack', label: 'میان‌وعده' },
]

const MINERAL_KEYS = new Set(['iron', 'zinc', 'calcium', 'magnesium', 'potassium'])

export default function RecipeDetailSheet({
  recipeId,
  onClose,
  onLogToCalories,
  onDeleteUserRecipe,
}) {
  const [recipe, setRecipe] = useState(null)
  const [scaled, setScaled] = useState(null)
  const [loading, setLoading] = useState(true)
  const [scaling, setScaling] = useState(false)
  const [error, setError] = useState(null)

  const [mode, setMode] = useState('servings')
  const [value, setValue] = useState('1')
  const [slotKey, setSlotKey] = useState('lunch')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    api(`/api/recipes/${encodeURIComponent(recipeId)}?servings=1`)
      .then(data => {
        if (!active) return
        setRecipe(data.recipe)
        setScaled(data.scaled)
        setMode('servings')
        setValue('1')
      })
      .catch(err => {
        if (!active) return
        setError(err.message || 'خطا در بارگذاری دستور پخت')
      })
      .finally(() => { if (active) setLoading(false) })

    const onKey = e => { if (e.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => {
      active = false
      window.removeEventListener('keydown', onKey)
    }
  }, [recipeId, onClose])

  const handleModeChange = nextMode => {
    setMode(nextMode)
    const cur = scaled?.nutrition
    if (!cur) return
    if (nextMode === 'servings') setValue(String(scaled.targetServings || 1))
    else if (nextMode === 'targetKcal') setValue(String(cur.kcal || 400))
    else if (nextMode === 'targetProtein') setValue(String(Math.round(cur.protein || 30)))
    else if (nextMode === 'targetGrams') setValue(String(cur.grams || 250))
  }

  const applyScale = async (nextMode, nextVal) => {
    const num = Number(nextVal)
    if (!recipe || !Number.isFinite(num) || num <= 0) return
    setScaling(true)
    try {
      const data = await api(`/api/recipes/${encodeURIComponent(recipe.id)}/scale`, {
        method: 'POST',
        body: JSON.stringify({ [nextMode]: num }),
      })
      if (data?.scaled) setScaled(data.scaled)
    } catch { /* ignore transient scale error */ }
    finally { setScaling(false) }
  }

  useEffect(() => {
    if (!recipe) return
    const num = Number(value)
    if (!Number.isFinite(num) || num <= 0) return
    const timer = setTimeout(() => { applyScale(mode, num) }, 220)
    return () => clearTimeout(timer)
  }, [mode, value, recipe?.id])

  const microChips = useMemo(() => {
    const m = scaled?.nutrition?.micronutrients || {}
    return DAILY_MICRONUTRIENT_TARGETS
      .map(t => ({
        key: t.key,
        labelFa: t.labelFa,
        value: m[t.key],
        unit: t.unitFa,
        group: MINERAL_KEYS.has(t.key) ? 'mineral' : 'vitamin',
        target: t.target,
      }))
      .filter(c => c.value != null)
  }, [scaled])

  const activeModeMeta = SCALE_MODES.find(m => m.id === mode) || SCALE_MODES[0]
  const nut = scaled?.nutrition

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm select-none sm:p-4"
      style={{ direction: 'rtl' }}
      onClick={e => { if (e.target === e.currentTarget) onClose?.() }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={recipe?.titleFa || 'جزئیات دستور پخت'}
        className="card flex max-h-[calc(100dvh-24px)] sm:max-h-[min(92dvh,840px)] w-full max-w-lg flex-col overflow-hidden rounded-3xl !p-0 bg-[var(--surface)] border border-white/40 dark:border-white/10 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-black/[0.06] dark:border-white/[0.08] px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-xl">
              {recipe?.icon || '🍽️'}
            </span>
            <div className="min-w-0">
              <h2 className="m-0 truncate text-[15px] font-black text-[var(--label)]">
                {recipe?.titleFa || 'در حال بارگذاری...'}
              </h2>
              {recipe && (
                <p className="m-0 mt-0.5 text-[11px] font-semibold text-[var(--label-2)]">
                  زمان کل: {toFaNum(recipe.totalMinutes || 0)} دقیقه · پایه: {toFaNum(recipe.servings)} پرس
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 space-y-5">
          {loading && (
            <div className="py-10 text-center text-xs font-bold text-[var(--label-2)]">
              در حال محاسبهٔ دقیق مواد و ریزمغذی‌ها...
            </div>
          )}
          {error && (
            <div className="rounded-2xl bg-rose-500/10 p-3 text-xs font-bold text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {!loading && recipe && scaled && nut && (
            <>
              {recipe.descriptionFa && (
                <p className="m-0 text-xs leading-6 text-[var(--label-2)]">
                  {recipe.descriptionFa}
                </p>
              )}

              {/* 4-Mode Interactive Scaler */}
              <section className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.05] p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-[var(--label)]">اسکیل هوشمند دستور پخت</span>
                  <span className="text-[10.5px] font-bold text-emerald-700 dark:text-emerald-300">
                    {scaling ? 'در حال محاسبه...' : `${toFaNum(scaled.targetServings)} پرس · ${toFaNum(scaled.yieldGrams)} گرم`}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {SCALE_MODES.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleModeChange(m.id)}
                      className={`cursor-pointer rounded-xl px-2 py-1.5 text-[10.5px] font-bold transition-colors ${
                        mode === m.id
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-[var(--surface)] text-[var(--label-2)] border border-black/[0.05] dark:border-white/[0.08]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setValue(v => String(Math.max(activeModeMeta.step, Number((Number(v || 0) - activeModeMeta.step).toFixed(2)))))}
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-black/[0.06] bg-[var(--surface)] text-base font-black text-[var(--label)] dark:border-white/10"
                  >
                    −
                  </button>
                  <div className="relative flex-1">
                    <input
                      type="number"
                      min="0.25"
                      step={activeModeMeta.step}
                      value={value}
                      onChange={e => setValue(e.target.value)}
                      className="h-10 w-full rounded-xl border border-black/10 bg-[var(--surface)] px-3 text-center font-mono text-sm font-black text-[var(--label)] dark:border-white/15"
                    />
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[10.5px] font-bold text-[var(--label-3)]">
                      {activeModeMeta.unit}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setValue(v => String(Number((Number(v || 0) + activeModeMeta.step).toFixed(2))))}
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-black/[0.06] bg-[var(--surface)] text-base font-black text-[var(--label)] dark:border-white/10"
                  >
                    +
                  </button>
                </div>
              </section>

              {/* Scaled Macros */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 px-2 py-2.5">
                  <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">کالری</div>
                  <div className="mt-1 font-mono text-base font-black text-[var(--label)]">{toFaNum(nut.kcal)}</div>
                </div>
                <div className="rounded-2xl bg-[var(--surface-2)] px-2 py-2.5">
                  <div className="text-[10px] font-bold text-[var(--label-2)]">پروتئین</div>
                  <div className="mt-1 font-mono text-base font-black text-emerald-700 dark:text-emerald-300">{toFaNum(nut.protein)}گ</div>
                </div>
                <div className="rounded-2xl bg-[var(--surface-2)] px-2 py-2.5">
                  <div className="text-[10px] font-bold text-[var(--label-2)]">کربوهیدرات</div>
                  <div className="mt-1 font-mono text-base font-black text-[var(--label)]">{toFaNum(nut.carbs)}گ</div>
                </div>
                <div className="rounded-2xl bg-[var(--surface-2)] px-2 py-2.5">
                  <div className="text-[10px] font-bold text-[var(--label-2)]">چربی</div>
                  <div className="mt-1 font-mono text-base font-black text-[var(--label)]">{toFaNum(nut.fat)}گ</div>
                </div>
              </div>

              {/* Scaled Ingredients */}
              <section className="space-y-2">
                <h3 className="m-0 text-[13px] font-black text-[var(--label)]">
                  مواد اولیه (مقیاس‌شده برای {toFaNum(scaled.targetServings)} پرس)
                </h3>
                <ul className="m-0 list-none space-y-1.5 p-0">
                  {scaled.ingredients.map((ing, idx) => (
                    <li
                      key={`${ing.foodId}_${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-xs"
                    >
                      <span className="font-bold text-[var(--label)]">{ing.nameFa}</span>
                      <span className="shrink-0 font-mono font-black text-emerald-700 dark:text-emerald-300">
                        {toFaNum(ing.grams)} گرم
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* 12 Micronutrients Grid */}
              <PortionSheetMicronutrients microChips={microChips} />

              {/* Cooking Steps */}
              {Array.isArray(recipe.stepsFa) && recipe.stepsFa.length > 0 && (
                <section className="space-y-2">
                  <h3 className="m-0 text-[13px] font-black text-[var(--label)]">طرز تهیه</h3>
                  <ol className="m-0 list-none space-y-2 p-0">
                    {recipe.stepsFa.map((step, i) => (
                      <li key={i} className="flex items-start gap-2.5 rounded-xl bg-[var(--surface-2)]/70 p-2.5 text-xs leading-6 text-[var(--label)]">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 font-mono text-[10.5px] font-black text-emerald-700 dark:text-emerald-300">
                          {toFaNum(i + 1)}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {/* Meal Slot Picker */}
              <section className="space-y-2">
                <div className="text-[11px] font-bold text-[var(--label-2)]">ثبت در وعدهٔ امروز:</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {MEAL_SLOTS.map(s => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlotKey(s.id)}
                      className={`cursor-pointer rounded-xl py-2 text-[11px] font-bold transition-colors ${
                        slotKey === s.id
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        {!loading && recipe && scaled && (
          <div className="flex items-center gap-2 border-t border-black/[0.06] dark:border-white/[0.08] p-3.5">
            {recipe.owner === 'user' && onDeleteUserRecipe && (
              <button
                type="button"
                onClick={() => onDeleteUserRecipe(recipe.id)}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                aria-label="حذف دستور پخت شخصی"
              >
                <Icon name="trash" size={16} />
              </button>
            )}
            <button
              type="button"
              onClick={() => onLogToCalories?.(slotKey, scaled.logEntry)}
              className="flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-xs font-black text-white shadow-sm hover:bg-emerald-700"
            >
              <Icon name="plus" size={16} />
              <span>ثبت در کالری‌شمار ({toFaNum(scaled.nutrition.kcal)} کالری)</span>
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}
