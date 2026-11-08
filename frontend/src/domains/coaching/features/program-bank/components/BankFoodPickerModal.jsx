import { useState, useEffect, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import { fetchFoods, fetchFoodCategories } from '@domains/nutrition/lib/calorie/calorie-api.js'
import { FREQUENT_FITNESS_FOODS } from '@domains/nutrition/lib/diet/diet-combos.js'

const fa = toPersianDigits

const FALLBACK_CATEGORIES = [
  { id: 'all', label: 'همه غذاها' },
  { id: 'fitness_protein', label: 'پروتئین فیتنس' },
  { id: 'stews_rice', label: 'خورش و پلو' },
  { id: 'traditional', label: 'سنتی و آش' },
  { id: 'bread_grains', label: 'نان و غلات' },
  { id: 'dairy_breakfast', label: 'لبنیات و صبحانه' },
  { id: 'fruits_salads', label: 'میوه و سالاد' },
  { id: 'fast_food', label: 'فست‌فود' },
]

export const FOOD_UNITS = [
  { id: 'grams', name: 'گرم', gramFactor: 1 },
  { id: 'piece', name: 'عدد / تکه', gramFactor: 50 },
  { id: 'skimmer', name: 'کفگیر برنج', gramFactor: 70 },
  { id: 'ladle', name: 'ملاقه خورش', gramFactor: 100 },
  { id: 'palm', name: 'کف دست نان', gramFactor: 30 },
  { id: 'tbsp', name: 'قاشق غذاخوری', gramFactor: 20 },
  { id: 'glass', name: 'لیوان', gramFactor: 240 },
  { id: 'bowl', name: 'کاسه / پیاله', gramFactor: 200 },
  { id: 'matchbox', name: 'قوطی کبریت پنیر', gramFactor: 30 },
  { id: 'slice', name: 'برش / اسلایس', gramFactor: 80 },
]

export function calculateFoodMacros(food, unit, quantity) {
  if (!food) return { totalGrams: 0, kcal: 0, protein: 0, carbs: 0, fat: 0, amountLabel: '' }
  const qty = Number(quantity) || 1
  const gramFactor = unit?.gramFactor || 1
  const totalGrams = unit?.id === 'grams' ? qty : Math.round(qty * gramFactor)
  const factor = totalGrams / 100

  const kcal = Math.round((Number(food.kcalPer100g) || 0) * factor)
  const protein = Math.round((Number(food.proteinPer100g) || 0) * factor * 10) / 10
  const carbs = Math.round((Number(food.carbsPer100g) || 0) * factor * 10) / 10
  const fat = Math.round((Number(food.fatPer100g) || 0) * factor * 10) / 10

  let amountLabel = `${fa(qty)} ${unit?.name || 'گرم'}`
  if (unit?.id !== 'grams') {
    amountLabel += ` (${fa(totalGrams)} گرم)`
  }

  return { totalGrams, kcal, protein, carbs, fat, amountLabel }
}

export default function BankFoodPickerModal({
  isOpen,
  onClose,
  slotLabel = 'وعده',
  slotId = 'breakfast',
  onSelectFood,
  onAddBlank,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [athleteOnly, setAthleteOnly] = useState(false)
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES)
  const [apiFoods, setApiFoods] = useState(FOOD_DATABASE)
  const [totalDatabaseCount, setTotalDatabaseCount] = useState(FOOD_DATABASE.length)
  const [isDatabaseConnected, setIsDatabaseConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Selection state
  const [selectedFood, setSelectedFood] = useState(null)
  const [selectedUnitId, setSelectedUnitId] = useState('grams')
  const [portionQuantity, setPortionQuantity] = useState('100')

  // Load categories from API on mount
  useEffect(() => {
    let mounted = true
    fetchFoodCategories()
      .then(res => {
        if (mounted && res?.categories?.length) {
          setCategories([
            { id: 'all', label: 'همه غذاها' },
            ...res.categories.map(c => ({ id: c.id, label: c.labelFa || c.label })),
          ])
        }
      })
      .catch(() => {})
    return () => {
      mounted = false
    }
  }, [])

  // Search API / update dataset
  useEffect(() => {
    if (!isOpen) return
    let mounted = true
    setIsLoading(true)
    const timer = setTimeout(() => {
      fetchFoods({
        q: searchQuery,
        category: selectedCategory,
        onlyHighProtein: athleteOnly || selectedCategory === 'fitness_protein',
        minProtein: athleteOnly ? 12 : (selectedCategory === 'fitness_protein' ? 12 : 0),
        limit: 80,
      })
        .then(res => {
          if (mounted && res?.foods) {
            setApiFoods(res.foods)
            if (res.total) {
              setTotalDatabaseCount(res.total)
              setIsDatabaseConnected(true)
            }
          }
        })
        .catch(() => {
          // Fallback to local database
          if (mounted) setIsDatabaseConnected(false)
        })
        .finally(() => {
          if (mounted) setIsLoading(false)
        })
    }, 200)

    return () => {
      mounted = false
      clearTimeout(timer)
    }
  }, [isOpen, searchQuery, selectedCategory, athleteOnly])

  // Filter foods for display
  const filteredFoods = useMemo(() => {
    if (isDatabaseConnected && apiFoods.length > 0) {
      return apiFoods
    }
    const q = searchQuery.trim().toLowerCase()
    return FOOD_DATABASE.filter(food => {
      if (q) {
        const matchesFa = (food.nameFa || '').toLowerCase().includes(q)
        const matchesEn = (food.nameEn || '').toLowerCase().includes(q)
        const matchesCat = (food.categoryFa || '').toLowerCase().includes(q)
        if (!matchesFa && !matchesEn && !matchesCat) return false
      }
      if (selectedCategory !== 'all') {
        if (selectedCategory === 'fitness_protein') {
          if (food.category !== 'fitness_protein' && (food.proteinPer100g || 0) < 12) return false
        } else if (food.category !== selectedCategory) {
          return false
        }
      }
      if (athleteOnly && (food.proteinPer100g || 0) < 12) {
        return false
      }
      return true
    })
  }, [isDatabaseConnected, apiFoods, searchQuery, selectedCategory, athleteOnly])

  // Available units for the selected food
  const availableUnits = useMemo(() => {
    if (selectedFood?.units && Array.isArray(selectedFood.units) && selectedFood.units.length > 0) {
      return [
        ...selectedFood.units.map(u => ({
          id: u.id || u.labelFa,
          name: u.labelFa || u.name,
          gramFactor: u.gramEquivalent || Math.round((u.multiplier || 1) * 100),
        })),
        ...FOOD_UNITS.filter(u => u.id === 'grams'),
      ]
    }
    return FOOD_UNITS
  }, [selectedFood])

  const activeUnit = useMemo(() => {
    return availableUnits.find(u => u.id === selectedUnitId) || availableUnits[0] || FOOD_UNITS[0]
  }, [availableUnits, selectedUnitId])

  // Calculated macros for selected food
  const currentMacros = useMemo(() => {
    return calculateFoodMacros(selectedFood, activeUnit, portionQuantity)
  }, [selectedFood, activeUnit, portionQuantity])

  const handlePickFood = food => {
    setSelectedFood(food)
    setSelectedUnitId(food.defaultUnit || 'grams')
    setPortionQuantity(String(food.defaultAmount || food.defaultGrams || 100))
  }

  const handleConfirmAdd = () => {
    if (!selectedFood) return
    onSelectFood?.({
      id: `food_${slotId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      foodId: selectedFood.id,
      name: selectedFood.nameFa || selectedFood.nameEn || 'ماده غذایی',
      amount: currentMacros.amountLabel,
      kcal: currentMacros.kcal,
      protein: currentMacros.protein,
      carbs: currentMacros.carbs,
      fat: currentMacros.fat,
      icon: selectedFood.icon || '🍲',
    })
    setSelectedFood(null)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs select-text sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`بانک غذا - افزودن به ${slotLabel}`}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-3xl border border-[var(--sep)] bg-[var(--surface)] shadow-2xl overflow-hidden font-sans text-start"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--sep)] p-3.5 sm:p-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Icon name="apple" size={18} />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="m-0 text-xs font-black text-[var(--label)] sm:text-sm">
                  بانک جامع مواد غذایی
                </h3>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[9px] font-black ${
                    isDatabaseConnected
                      ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${isDatabaseConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                  {fa(totalDatabaseCount)} غذا
                </span>
              </div>
              <p className="m-0 text-[10.5px] font-bold text-[var(--label-3)]">
                افزودن مستقیم به وعده «{slotLabel}» با محاسبه دقیق کالری و ماکروها
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره"
            className="grid h-8 w-8 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]"
          >
            <Icon name="x" size={15} />
          </button>
        </div>

        {/* Search & Category Filter Section */}
        <div className="space-y-2 border-b border-[var(--sep)] bg-[var(--surface-2)]/40 p-3 sm:p-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute inset-y-0 start-3 grid place-items-center text-[var(--label-3)]">
                <Icon name="search" size={14} />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="جستجوی غذا (مثال: سینه مرغ، برنج کته، جو دوسر، تخم مرغ...)"
                className="h-10 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface)] ps-9 pe-9 text-xs font-black text-[var(--label)] outline-none focus:border-emerald-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="پاک کردن جستجو"
                  className="absolute inset-y-0 end-2.5 my-auto grid h-6 w-6 place-items-center rounded-lg text-[var(--label-3)] hover:text-[var(--label)]"
                >
                  <Icon name="x" size={12} />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setAthleteOnly(v => !v)}
              className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-2xl border px-3 text-[11px] font-black transition-all ${
                athleteOnly
                  ? 'border-blue-500/40 bg-blue-500/15 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <span>💪</span>
              <span className="hidden sm:inline">فقط پرپروتئین (&gt;۱۲g)</span>
              <span className="sm:hidden">پرپروتئین</span>
            </button>
          </div>

          {/* Categories Horizontal Scroll */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px] no-scrollbar">
            {categories.map(cat => {
              const active = selectedCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`shrink-0 rounded-xl px-2.5 py-1 font-black transition-all cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  {cat.label}
                </button>
              )
            })}
          </div>

          {/* Quick Frequent Fitness Food Chips (1-Tap Select) */}
          <div className="space-y-1 pt-1 border-t border-[var(--sep)]/60">
            <div className="flex items-center justify-between text-[10px] font-black text-[var(--label-3)]">
              <span className="flex items-center gap-1">
                <span className="text-amber-500">⚡</span>
                <span>اقلام پرمصرف ورزشی (انتخاب سریع با ۱ لمس):</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[10.5px] no-scrollbar">
              {FREQUENT_FITNESS_FOODS.map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => handlePickFood({
                    id: f.id,
                    nameFa: f.nameFa,
                    icon: f.icon,
                    kcalPer100g: f.kcalPer100g,
                    proteinPer100g: f.proteinPer100g,
                    carbsPer100g: f.carbsPer100g,
                    fatPer100g: f.fatPer100g,
                    defaultAmount: f.defaultGrams,
                    defaultUnit: 'grams',
                  })}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-2 py-1 font-black transition-all ${
                    selectedFood?.id === f.id
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:border-emerald-500/40 hover:text-[var(--label)]'
                  }`}
                >
                  <span>{f.icon}</span>
                  <span>{f.nameFa}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Foods Grid / List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 min-h-[180px] max-h-[300px] space-y-1.5">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-8 text-[var(--label-3)]">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
              <p className="mt-2 text-xs font-bold">در حال بارگذاری غذاها...</p>
            </div>
          ) : filteredFoods.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--label-3)]">
              موردی با عنوان «{searchQuery}» پیدا نشد.
            </div>
          ) : (
            filteredFoods.slice(0, 50).map(food => {
              const isSelected = selectedFood?.id === food.id
              return (
                <div
                  key={food.id}
                  onClick={() => handlePickFood(food)}
                  className={`flex cursor-pointer items-center justify-between rounded-2xl border p-2.5 transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-500/10 shadow-xs'
                      : 'border-[var(--sep)] bg-[var(--surface-2)]/40 hover:border-emerald-500/30 hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--surface)] text-base shadow-2xs">
                      {food.icon || '🍲'}
                    </span>
                    <div className="min-w-0">
                      <p className="m-0 truncate text-xs font-black text-[var(--label)]">
                        {food.nameFa || food.nameEn}
                      </p>
                      {food.nameEn && food.nameFa && (
                        <p className="m-0 truncate text-[10px] font-bold text-[var(--label-3)]">
                          {food.nameEn}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-end font-mono text-[10px]">
                      <span className="font-black text-[var(--label)]">
                        {fa(food.kcalPer100g || 0)} <span className="text-[9px] font-bold text-[var(--label-3)]">kcal/100g</span>
                      </span>
                      <div className="flex items-center gap-1.5 text-[9px] font-bold">
                        <span className="text-blue-600 dark:text-blue-400">P: {fa(food.proteinPer100g || 0)}</span>
                        <span className="text-amber-600 dark:text-amber-400">C: {fa(food.carbsPer100g || 0)}</span>
                        <span className="text-rose-600 dark:text-rose-400">F: {fa(food.fatPer100g || 0)}</span>
                      </div>
                    </div>

                    <span
                      className={`grid h-7 w-7 place-items-center rounded-xl border transition-all ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-600 text-white'
                          : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-3)]'
                      }`}
                    >
                      <Icon name={isSelected ? 'check' : 'plus'} size={13} />
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Selected Food Macro Configuration Drawer */}
        {selectedFood ? (
          <div className="border-t border-emerald-500/30 bg-emerald-500/5 p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">{selectedFood.icon || '🍲'}</span>
                <div>
                  <h4 className="m-0 text-xs font-black text-[var(--label)]">
                    {selectedFood.nameFa || selectedFood.nameEn}
                  </h4>
                  <span className="text-[10px] font-bold text-[var(--label-3)]">
                    ارزش هر ۱۰۰ گرم: {fa(selectedFood.kcalPer100g || 0)} kcal | P: {fa(selectedFood.proteinPer100g || 0)}g
                  </span>
                </div>
              </div>

              {/* Live Macros calculated */}
              <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/20 bg-[var(--surface)] px-3 py-1.5 text-xs font-black shadow-2xs">
                <span className="text-emerald-700 dark:text-emerald-300">
                  {fa(currentMacros.kcal)} kcal
                </span>
                <span className="text-[var(--sep)]">|</span>
                <span className="text-blue-600 dark:text-blue-400">P: {fa(currentMacros.protein)}g</span>
                <span className="text-amber-600 dark:text-amber-400">C: {fa(currentMacros.carbs)}g</span>
                <span className="text-rose-600 dark:text-rose-400">F: {fa(currentMacros.fat)}g</span>
              </div>
            </div>

            {/* Quantity and Unit Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
                <label className="text-[11px] font-black text-[var(--label-2)]">مقدار:</label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={portionQuantity}
                  onChange={e => setPortionQuantity(e.target.value)}
                  className="h-9 w-20 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2 text-center text-xs font-black text-[var(--label)] outline-none focus:border-emerald-500"
                />
                <select
                  value={selectedUnitId}
                  onChange={e => setSelectedUnitId(e.target.value)}
                  className="h-9 flex-1 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2 text-xs font-black text-[var(--label)] outline-none focus:border-emerald-500"
                >
                  {availableUnits.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.name} {u.id !== 'grams' ? `(~${fa(u.gramFactor)}g)` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quick Amount Pills */}
              <div className="flex items-center gap-1">
                {[50, 100, 150, 200].map(amt => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setSelectedUnitId('grams')
                      setPortionQuantity(String(amt))
                    }}
                    className="h-8 rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2 text-[10px] font-black text-[var(--label-2)] hover:border-emerald-500/40 hover:text-[var(--label)]"
                  >
                    {fa(amt)}g
                  </button>
                ))}
              </div>

              {/* Add button */}
              <button
                type="button"
                onClick={handleConfirmAdd}
                className="bank-lift ms-auto inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-4 text-xs font-black text-white shadow-md hover:bg-emerald-500"
              >
                <Icon name="plus" size={14} />
                <span>افزودن به {slotLabel}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between border-t border-[var(--sep)] bg-[var(--surface-2)]/30 p-3 sm:px-4">
            <span className="text-[11px] font-bold text-[var(--label-3)]">
              برای افزودن، یک غذا را از لیست بالا لمس کنید.
            </span>
            {onAddBlank && (
              <button
                type="button"
                onClick={() => {
                  onAddBlank()
                  onClose()
                }}
                className="inline-flex items-center gap-1 text-[11px] font-black text-[var(--label-2)] hover:text-emerald-600"
              >
                <Icon name="plus" size={12} />
                <span>ثبت دستی بدون دیتاست</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
