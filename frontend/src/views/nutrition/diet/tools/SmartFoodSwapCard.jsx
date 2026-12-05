import { useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import {
  extractRegimenFoods,
  computeFoodNutrition,
  findFoodSwaps,
} from '@domains/nutrition/lib/diet/diet-tools-model.js'

const QUICK_POPULAR_IDS = ['chicken_breast_grilled', 'egg_boiled', 'tuna_water', 'lentils_cooked', 'rice_white', 'oats']

export default function SmartFoodSwapCard({ todayRegimen, isFa = true }) {
  const [expanded, setExpanded] = useState(false)
  const [sourceMode, setSourceMode] = useState('today') // 'today' | 'database'
  const [swapMode, setSwapMode] = useState('protein') // 'protein' | 'kcal'
  const [selectedRegimenId, setSelectedRegimenId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDbFood, setSelectedDbFood] = useState(null)
  const [customGrams, setCustomGrams] = useState(150)

  const todayFoods = useMemo(() => extractRegimenFoods(todayRegimen), [todayRegimen])
  const effectiveSourceMode = sourceMode === 'today' && todayFoods.length > 0 ? 'today' : 'database'

  const activeRegimenFood = useMemo(() => {
    if (todayFoods.length === 0) return null
    return todayFoods.find(f => f.id === selectedRegimenId) || todayFoods[0]
  }, [todayFoods, selectedRegimenId])

  const popularDbFoods = useMemo(() => {
    const picked = QUICK_POPULAR_IDS
      .map(id => FOOD_DATABASE.find(f => f.id === id))
      .filter(Boolean)
    return picked.length > 0 ? picked : FOOD_DATABASE.slice(0, 6)
  }, [])

  const dbSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return popularDbFoods
    return FOOD_DATABASE.filter(item => {
      const fa = (item.nameFa || item.name || '').toLowerCase()
      const en = (item.nameEn || '').toLowerCase()
      return fa.includes(q) || en.includes(q)
    }).slice(0, 8)
  }, [searchQuery, popularDbFoods])

  const activeSource = useMemo(() => {
    if (effectiveSourceMode === 'today') return activeRegimenFood
    const food = selectedDbFood || popularDbFoods[0]
    return food ? computeFoodNutrition(food, customGrams) : null
  }, [effectiveSourceMode, activeRegimenFood, selectedDbFood, popularDbFoods, customGrams])

  const swaps = useMemo(() => {
    if (!activeSource) return []
    return findFoodSwaps(activeSource, FOOD_DATABASE, { mode: swapMode, limit: 6 })
  }, [activeSource, swapMode])

  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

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
              <Icon name="repeat" size={20} />
            </span>
            <div className="flex min-w-0 flex-col items-start gap-1">
              <strong className="text-sm font-black leading-snug text-[var(--label)]">
                {isFa ? 'جایگزین هوشمند غذا' : 'Smart food swap'}
              </strong>
              <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[10.5px] font-extrabold text-emerald-700 dark:text-emerald-300">
                {isFa ? 'هم‌کالری / هم‌پروتئین' : 'Iso-macro'}
              </span>
            </div>
          </div>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
            <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={16} />
          </span>
        </div>
        <p className="mb-0 mt-2.5 text-xs leading-6 text-[var(--label-2)]">
          {isFa
            ? 'معادل‌یابی دقیق غذاهای امروز از دیتابیس غذایی'
            : 'Find equal-protein or equal-calorie swaps from the food database'}
        </p>
      </button>

      {expanded && (
        <div className="mt-4 space-y-3 border-t border-emerald-500/12 pt-3.5">
          {/* Source Toggle: Today's meals vs Full Database */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--surface-2)] p-1">
            <button
              type="button"
              disabled={todayFoods.length === 0}
              onClick={() => setSourceMode('today')}
              className={`min-h-9 cursor-pointer rounded-xl px-2 text-xs font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                effectiveSourceMode === 'today'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {isFa ? `وعده‌های امروز (${fmt(todayFoods.length)})` : `Today’s meals (${todayFoods.length})`}
            </button>
            <button
              type="button"
              onClick={() => setSourceMode('database')}
              className={`min-h-9 cursor-pointer rounded-xl px-2 text-xs font-extrabold transition-colors ${
                effectiveSourceMode === 'database'
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {isFa ? 'جست‌وجو در دیتابیس' : 'Search database'}
            </button>
          </div>

          {/* Picker */}
          {effectiveSourceMode === 'today' ? (
            <div className="flex flex-wrap gap-1.5">
              {todayFoods.map(food => {
                const isSelected = activeRegimenFood?.id === food.id
                return (
                  <button
                    key={food.id}
                    type="button"
                    onClick={() => setSelectedRegimenId(food.id)}
                    className={`cursor-pointer rounded-xl border px-2.5 py-1.5 text-[11.5px] font-bold transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                        : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:border-emerald-500/30'
                    }`}
                  >
                    <span>{food.name}</span>
                    {food.amount && (
                      <span className="ms-1 text-[10px] opacity-75">({food.amount})</span>
                    )}
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder={isFa ? 'نام غذا (مثلاً سینه مرغ، برنج، عدس)...' : 'Search food...'}
                    className="min-h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)] outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="flex items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-1.5">
                  <input
                    type="number"
                    min={20}
                    max={1000}
                    step={10}
                    value={customGrams}
                    onChange={e => setCustomGrams(Math.max(10, Number(e.target.value) || 100))}
                    aria-label={isFa ? 'مقدار به گرم' : 'Grams'}
                    className="w-14 bg-transparent text-center text-xs font-black tabular-nums text-[var(--label)] outline-none"
                  />
                  <span className="text-[10.5px] font-bold text-[var(--label-2)]">{isFa ? 'گرم' : 'g'}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {dbSearchResults.map(item => {
                  const isSelected = (selectedDbFood?.id || popularDbFoods[0]?.id) === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedDbFood(item)}
                      className={`cursor-pointer rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                          : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:border-emerald-500/30'
                      }`}
                    >
                      {item.nameFa || item.nameEn}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Selected Food Summary + Match Mode */}
          {activeSource && (
            <div className="rounded-2xl bg-emerald-500/[0.06] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-black text-[var(--label)]">
                    {activeSource.name}
                    {activeSource.grams ? ` (${fmt(activeSource.grams)} ${isFa ? 'گرم' : 'g'})` : activeSource.amount ? ` (${activeSource.amount})` : ''}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] font-bold tabular-nums text-[var(--label-2)]">
                    <span>{fmt(activeSource.kcal)} kcal</span>
                    <span>•</span>
                    <span>{isFa ? `پروتئین ${fmt(activeSource.protein)}g` : `P ${activeSource.protein}g`}</span>
                    <span>•</span>
                    <span>{isFa ? `کربوهیدرات ${fmt(activeSource.carbs)}g` : `C ${activeSource.carbs}g`}</span>
                    <span>•</span>
                    <span>{isFa ? `چربی ${fmt(activeSource.fat)}g` : `F ${activeSource.fat}g`}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 rounded-xl bg-[var(--surface-1)] p-1">
                  <button
                    type="button"
                    onClick={() => setSwapMode('protein')}
                    className={`cursor-pointer rounded-lg px-2 py-1 text-[10.5px] font-extrabold transition-colors ${
                      swapMode === 'protein'
                        ? 'bg-emerald-600 text-white'
                        : 'text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    {isFa ? 'هم‌پروتئین' : 'Protein'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSwapMode('kcal')}
                    className={`cursor-pointer rounded-lg px-2 py-1 text-[10.5px] font-extrabold transition-colors ${
                      swapMode === 'kcal'
                        ? 'bg-emerald-600 text-white'
                        : 'text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    {isFa ? 'هم‌کالری' : 'Calories'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Swap Results */}
          {swaps.length > 0 ? (
            <div className="space-y-2">
              <div className="text-[11px] font-extrabold text-[var(--label-2)]">
                {isFa ? 'پیشنهادهای جایگزین معادل:' : 'Equivalent swaps:'}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {swaps.map(swap => (
                  <div
                    key={swap.id}
                    className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-extrabold text-[var(--label)]">
                        {isFa ? swap.nameFa : (swap.nameEn || swap.nameFa)}
                      </span>
                      <span className="shrink-0 rounded-lg bg-emerald-500/15 px-2 py-0.5 text-[11px] font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                        {fmt(swap.equivGrams)} {isFa ? 'گرم' : 'g'}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10.5px] font-bold tabular-nums text-[var(--label-2)]">
                      <span>{fmt(swap.kcal)} kcal</span>
                      <span>•</span>
                      <span>P {fmt(swap.protein)}g</span>
                      <span>•</span>
                      <span>C {fmt(swap.carbs)}g</span>
                      <span>•</span>
                      <span>F {fmt(swap.fat)}g</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="m-0 rounded-2xl bg-[var(--surface-2)] p-3 text-center text-xs text-[var(--label-2)]">
              {isFa
                ? 'جایگزین مناسبی برای این مقدار پیدا نشد؛ حالت هم‌کالری یا مقدار گرم را تغییر دهید.'
                : 'No equivalent swaps found for this portion. Try switching match mode or grams.'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
