import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { FOOD_UNITS, MEAL_SLOTS, toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import { computeFoodNutrients } from '@domains/nutrition/features/calories/calorie-model.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * 3D/Fluent style food category visual theme mapping
 */
const FOOD_CATEGORY_THEMES = {
  fruits_salads: {
    labelFa: 'میوه و سبزیجات',
    tagFa: 'سبزیجات و سالاد',
    badgeIcon: '🥗',
    bgGradient: 'from-emerald-500/20 via-teal-500/10 to-green-500/20 dark:from-emerald-950/60 dark:via-teal-950/40 dark:to-green-950/40',
    blobColor: 'bg-emerald-500/25',
    accentBorder: 'border-emerald-500/25 dark:border-emerald-500/20',
    tagColor: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30',
  },
  stews_rice: {
    labelFa: 'خورش و برنج ایرانی',
    tagFa: 'غذای سنتی و اصیل',
    badgeIcon: '🍲',
    bgGradient: 'from-amber-500/20 via-orange-500/10 to-yellow-500/20 dark:from-amber-950/60 dark:via-orange-950/40 dark:to-yellow-950/40',
    blobColor: 'bg-amber-500/25',
    accentBorder: 'border-amber-500/25 dark:border-amber-500/20',
    tagColor: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
  },
  fitness_protein: {
    labelFa: 'پروتئین فیتنس و گوشت',
    tagFa: 'پروتئین بالا / عضله‌ساز',
    badgeIcon: '🥩',
    bgGradient: 'from-rose-500/20 via-red-500/10 to-orange-500/20 dark:from-rose-950/60 dark:via-red-950/40 dark:to-orange-950/40',
    blobColor: 'bg-rose-500/25',
    accentBorder: 'border-rose-500/25 dark:border-rose-500/20',
    tagColor: 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30',
  },
  bread_grains: {
    labelFa: 'نان و غلات',
    tagFa: 'غلات و کربوهیدرات کمپلکس',
    badgeIcon: '🌾',
    bgGradient: 'from-yellow-500/20 via-amber-500/10 to-orange-500/15 dark:from-yellow-950/60 dark:via-amber-950/40 dark:to-orange-950/40',
    blobColor: 'bg-yellow-500/25',
    accentBorder: 'border-yellow-500/25 dark:border-yellow-500/20',
    tagColor: 'bg-yellow-500/15 text-yellow-800 dark:text-yellow-300 border-yellow-500/30',
  },
  dairy_breakfast: {
    labelFa: 'لبنیات و صبحانه',
    tagFa: 'لبنیات و پروتئین شیری',
    badgeIcon: '🥛',
    bgGradient: 'from-blue-500/20 via-sky-500/10 to-indigo-500/15 dark:from-blue-950/60 dark:via-sky-950/40 dark:to-indigo-950/40',
    blobColor: 'bg-sky-500/25',
    accentBorder: 'border-sky-500/25 dark:border-sky-500/20',
    tagColor: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-500/30',
  },
  traditional: {
    labelFa: 'آش و غذای محلی',
    tagFa: 'خوراک محلی و حبوبات',
    badgeIcon: '🥣',
    bgGradient: 'from-teal-500/20 via-emerald-500/10 to-cyan-500/15 dark:from-teal-950/60 dark:via-emerald-950/40 dark:to-cyan-950/40',
    blobColor: 'bg-teal-500/25',
    accentBorder: 'border-teal-500/25 dark:border-teal-500/20',
    tagColor: 'bg-teal-500/15 text-teal-800 dark:text-teal-300 border-teal-500/30',
  },
  fast_food: {
    labelFa: 'فست‌فود و پرکالری',
    tagFa: 'فست‌فود و غذاهای سریع',
    badgeIcon: '🍔',
    bgGradient: 'from-orange-500/20 via-rose-500/10 to-amber-500/20 dark:from-orange-950/60 dark:via-rose-950/40 dark:to-amber-950/40',
    blobColor: 'bg-orange-500/25',
    accentBorder: 'border-orange-500/25 dark:border-orange-500/20',
    tagColor: 'bg-orange-500/15 text-orange-800 dark:text-orange-300 border-orange-500/30',
  },
  default: {
    labelFa: 'مواد اولیه غذایی',
    tagFa: 'ماده اولیه و خوراکی',
    badgeIcon: '🍽️',
    bgGradient: 'from-emerald-500/20 via-[var(--surface-2)] to-teal-500/20 dark:from-emerald-950/50 dark:via-slate-900 dark:to-teal-950/40',
    blobColor: 'bg-emerald-500/20',
    accentBorder: 'border-black/5 dark:border-white/10',
    tagColor: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/25',
  },
}

export default function PortionSheet({
  foodItem,
  slotKey = 'lunch',
  initialAmount,
  initialUnit,
  existingLogId,
  onClose,
  onSave,
}) {
  const [selectedUnit, setSelectedUnit] = useState(
    initialUnit || foodItem?.defaultUnit || 'grams'
  )
  const [amount, setAmount] = useState(
    initialAmount || foodItem?.defaultAmount || 100
  )

  const nutrients = useMemo(() => {
    if (!foodItem) return { grams: 0, kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, sodium: 0, cholesterol: 0 }
    return computeFoodNutrients(foodItem, amount, selectedUnit)
  }, [foodItem, amount, selectedUnit])

  const availableUnits = useMemo(() => {
    if (foodItem?.units && Array.isArray(foodItem.units) && foodItem.units.length > 0) {
      return foodItem.units.map(u => ({
        id: u.id || u.labelFa,
        labelFa: u.labelFa,
        gramEquivalent: u.gramEquivalent || Math.round((u.multiplier || 1) * 100),
      }))
    }
    return Object.values(FOOD_UNITS)
  }, [foodItem])

  const handleAmountChange = (e) => {
    const val = parseFloat(e.target.value)
    if (isNaN(val) || val < 0) {
      setAmount('')
    } else {
      setAmount(val)
    }
  }

  const handleConfirm = () => {
    const safeAmount = Number(amount) || (selectedUnit === 'grams' ? 100 : 1)
    const safeNutrients = computeFoodNutrients(foodItem, safeAmount, selectedUnit)

    const logItem = {
      id: existingLogId || `log_${Date.now()}`,
      foodId: foodItem.id,
      nameFa: foodItem.nameFa,
      amount: safeAmount,
      unit: selectedUnit,
      grams: safeNutrients.grams,
      kcal: safeNutrients.kcal,
      protein: safeNutrients.protein,
      carbs: safeNutrients.carbs,
      fat: safeNutrients.fat,
      fiber: safeNutrients.fiber,
      sugar: safeNutrients.sugar,
      sodium: safeNutrients.sodium,
      cholesterol: safeNutrients.cholesterol,
      icon: foodItem.icon,
      image: foodItem.image,
    }
    onSave(slotKey, logItem)
    onClose()
  }

  const categoryTheme = FOOD_CATEGORY_THEMES[foodItem?.category] || FOOD_CATEGORY_THEMES.default

  const scaledMicros = nutrients.micronutrients || foodItem?.micronutrients || {}
  const giValue = scaledMicros.gi ?? foodItem?.micronutrients?.gi ?? 43
  const glValue = scaledMicros.gl ?? foodItem?.micronutrients?.gl ?? 3.5

  const giText = giValue <= 35 ? 'خیلی کم' : giValue <= 55 ? 'کم' : giValue <= 69 ? 'متوسط' : giValue <= 84 ? 'بالا' : 'خیلی بالا'
  const giPercent = Math.min(95, Math.max(5, giValue))

  const glText = glValue <= 5 ? 'خیلی کم' : glValue <= 10 ? 'کم' : glValue <= 15 ? 'متوسط' : glValue <= 20 ? 'زیاد' : 'خیلی زیاد'
  const glPercent = Math.min(95, Math.max(5, (glValue / 25) * 100))

  const microChips = [
    { labelEn: 'Iron', value: scaledMicros.iron ?? 1.0 },
    { labelEn: 'Zinc', value: scaledMicros.zinc ?? 0.8 },
    { labelEn: 'Calcium', value: scaledMicros.calcium ?? 35.0 },
    { labelEn: 'Vitamin A', value: scaledMicros.vitamin_a ?? 175.0 },
    { labelEn: 'Vitamin C', value: scaledMicros.vitamin_c ?? 10.0 },
    { labelEn: 'Vitamin K', value: scaledMicros.vitamin_k ?? 25.0 },
    { labelEn: 'Magnesium', value: scaledMicros.magnesium ?? 20.0 },
    { labelEn: 'Potassium', value: scaledMicros.potassium ?? 180.0 },
  ].filter(m => m.value != null)

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end md:justify-center items-center p-0 md:p-4 select-none" style={{ direction: 'rtl' }}>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="card select-none w-full max-w-lg rounded-t-3xl md:rounded-3xl p-0 overflow-hidden shadow-2xl bg-[var(--surface)] border border-black/5 dark:border-white/10 flex flex-col max-h-[92vh]"
      >
        {/* 3D Visual Header with Category Context */}
        <div className={`relative w-full h-40 sm:h-48 bg-gradient-to-br ${categoryTheme.bgGradient} overflow-hidden shrink-0 border-b ${categoryTheme.accentBorder} flex flex-col items-center justify-center`}>
          {/* Ambient 3D Glow Blobs */}
          <div className={`absolute -top-12 -right-12 w-48 h-48 rounded-full ${categoryTheme.blobColor} blur-3xl pointer-events-none`} />
          <div className={`absolute -bottom-10 -left-10 w-44 h-44 rounded-full ${categoryTheme.blobColor} blur-2xl pointer-events-none`} />

          {/* Floating Category Badge Pill on Top Right */}
          <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 dark:bg-black/70 backdrop-blur-md text-[11px] font-black border border-black/5 dark:border-white/10 shadow-sm z-10 text-[var(--label)]">
            <span>{categoryTheme.badgeIcon}</span>
            <span>{foodItem?.categoryFa || categoryTheme.labelFa}</span>
          </div>

          {/* Close Button on Top Left */}
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="absolute top-3.5 left-3.5 w-8 h-8 rounded-full bg-white/80 dark:bg-black/60 backdrop-blur-md text-gray-800 dark:text-gray-100 flex items-center justify-center shadow-md hover:bg-white dark:hover:bg-black transition-all cursor-pointer z-10"
          >
            <Icon name="xmark" size={16} />
          </button>

          {/* Central 3D Icon Presentation */}
          <motion.div
            initial={{ scale: 0.8, rotate: -5 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="relative flex flex-col items-center justify-center"
          >
            {/* 3D Platform Disk */}
            <div className="w-24 h-6 rounded-full bg-black/10 dark:bg-white/10 blur-sm absolute -bottom-2 transform scale-x-125 pointer-events-none" />
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white/80 dark:bg-white/10 backdrop-blur-md border border-white/60 dark:border-white/15 shadow-xl flex items-center justify-center">
              <span className="text-5xl sm:text-6xl select-none transform hover:scale-110 transition-transform duration-300 drop-shadow-md">
                {foodItem?.icon || categoryTheme.badgeIcon}
              </span>
            </div>
          </motion.div>

          {/* Subtitle / Group indicator */}
          <span className="mt-2 text-[11px] font-bold text-[var(--label-2)] tracking-wide">
            گروه غذایی: {foodItem?.categoryFa || categoryTheme.labelFa}
          </span>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Food Title & Amount/Unit Controls Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${categoryTheme.tagColor}`}>
                  {categoryTheme.tagFa}
                </span>
                {foodItem?.isHighProtein && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 font-mono">
                    High Protein ⚡
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[var(--label)] m-0 mt-1 leading-tight">
                {foodItem?.nameFa || 'غذا'}
              </h2>
              <p className="text-[11px] font-medium text-[var(--label-2)] mt-0.5">
                اطلاعات غذایی (بر اساس {toFaNum(nutrients.grams || 100)} گرم)
              </p>
            </div>

            {/* Inputs: Amount and Unit Dropdown */}
            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
              {/* Unit Dropdown */}
              <div className="relative">
                <select
                  value={selectedUnit}
                  onChange={(e) => setSelectedUnit(e.target.value)}
                  className="appearance-none rounded-xl border border-black/10 dark:border-white/10 bg-[var(--surface-2)] text-[var(--label)] text-xs font-bold pl-7 pr-3 py-2 outline-none cursor-pointer focus:border-emerald-500 transition-colors"
                >
                  {availableUnits.map(u => (
                    <option key={u.id} value={u.id} className="bg-[var(--surface)] text-[var(--label)]">
                      {u.labelFa}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--label-2)]">
                  <Icon name="chevronDown" size={12} />
                </div>
              </div>

              {/* Amount Input */}
              <input
                type="number"
                min="1"
                step={selectedUnit === 'grams' ? '10' : '0.5'}
                value={amount}
                onChange={handleAmountChange}
                className="w-20 rounded-xl border border-black/10 dark:border-white/10 bg-[var(--surface-2)] text-[var(--label)] text-sm font-black font-mono text-center py-1.5 px-2 outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          </div>

          {/* Section: Colored Nutritional Values (2x4 Grid matching design) */}
          <div className="grid grid-cols-4 gap-2">
            {/* Row 1: Calorie, Protein, Carbs, Fat */}
            <div className="rounded-xl p-2.5 bg-rose-50/90 dark:bg-rose-950/25 border border-rose-200/70 dark:border-rose-900/40 text-center shadow-2xs flex flex-col justify-between">
              <span className="text-[10px] font-bold text-rose-700/80 dark:text-rose-300/80">کالری</span>
              <span className="text-xs font-black font-mono text-rose-600 dark:text-rose-400 mt-0.5">
                {toFaNum(nutrients.kcal)} کالری
              </span>
            </div>

            <div className="rounded-xl p-2.5 bg-blue-50/90 dark:bg-blue-950/25 border border-blue-200/70 dark:border-blue-900/40 text-center shadow-2xs flex flex-col justify-between">
              <span className="text-[10px] font-bold text-blue-700/80 dark:text-blue-300/80">پروتئین</span>
              <span className="text-xs font-black font-mono text-blue-600 dark:text-blue-400 mt-0.5">
                {toFaNum(nutrients.protein)} گرم
              </span>
            </div>

            <div className="rounded-xl p-2.5 bg-amber-50/90 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-900/40 text-center shadow-2xs flex flex-col justify-between">
              <span className="text-[10px] font-bold text-amber-700/80 dark:text-amber-300/80">کربوهیدرات</span>
              <span className="text-xs font-black font-mono text-amber-700 dark:text-amber-400 mt-0.5">
                {toFaNum(nutrients.carbs)} گرم
              </span>
            </div>

            <div className="rounded-xl p-2.5 bg-purple-50/90 dark:bg-purple-950/25 border border-purple-200/70 dark:border-purple-900/40 text-center shadow-2xs flex flex-col justify-between">
              <span className="text-[10px] font-bold text-purple-700/80 dark:text-purple-300/80">چربی</span>
              <span className="text-xs font-black font-mono text-purple-600 dark:text-purple-400 mt-0.5">
                {toFaNum(nutrients.fat)} گرم
              </span>
            </div>

            {/* Row 2: Fiber, Sugar, Sodium, Cholesterol */}
            <div className="rounded-xl p-2.5 bg-emerald-50/90 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-900/40 text-center shadow-2xs flex flex-col justify-between">
              <span className="text-[10px] font-bold text-emerald-700/80 dark:text-emerald-300/80">فیبر</span>
              <span className="text-xs font-black font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                {toFaNum(nutrients.fiber ?? 0)} گرم
              </span>
            </div>

            <div className="rounded-xl p-2.5 bg-pink-50/90 dark:bg-pink-950/25 border border-pink-200/70 dark:border-pink-900/40 text-center shadow-2xs flex flex-col justify-between">
              <span className="text-[10px] font-bold text-pink-700/80 dark:text-pink-300/80">قند</span>
              <span className="text-xs font-black font-mono text-pink-600 dark:text-pink-400 mt-0.5">
                {toFaNum(nutrients.sugar ?? 0)} گرم
              </span>
            </div>

            <div className="rounded-xl p-2.5 bg-orange-50/90 dark:bg-orange-950/25 border border-orange-200/70 dark:border-orange-900/40 text-center shadow-2xs flex flex-col justify-between">
              <span className="text-[10px] font-bold text-orange-700/80 dark:text-orange-300/80">سدیم</span>
              <span className="text-xs font-black font-mono text-orange-600 dark:text-orange-400 mt-0.5">
                {toFaNum(nutrients.sodium ?? 0)} میلی‌گرم
              </span>
            </div>

            <div className="rounded-xl p-2.5 bg-slate-100/90 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/50 text-center shadow-2xs flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-600/80 dark:text-slate-400/80">کلسترول</span>
              <span className="text-xs font-black font-mono text-slate-700 dark:text-slate-300 mt-0.5">
                {toFaNum(nutrients.cholesterol ?? 0)} میلی‌گرم
              </span>
            </div>
          </div>

          {/* Section: Glycemic Index & Load Gauges */}
          <div className="rounded-2xl bg-[var(--surface-2)]/60 dark:bg-white/[0.02] border border-black/5 dark:border-white/5 p-4 space-y-4">
            {/* GI Gauge */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-black">
                <span className="text-[var(--label)]">شاخص گلایسمی (GI)</span>
                <div className="text-[var(--label-2)] flex items-center gap-1">
                  <span>{giText}</span>
                  <span className="font-mono font-bold text-[11px]">({toFaNum(giValue)})</span>
                </div>
              </div>

              <div className="relative pt-3 pb-0.5">
                <div
                  className="absolute top-0 -translate-x-1/2 text-[10px] text-[var(--label)] transition-all duration-300 pointer-events-none"
                  style={{ left: `${giPercent}%` }}
                >
                  ▼
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden flex gap-0.5 bg-black/5 dark:bg-white/5 p-0.5">
                  <div className="h-full flex-1 rounded-s-full bg-emerald-600" title="خیلی کم (< 35)" />
                  <div className="h-full flex-1 bg-emerald-400" title="کم (35-55)" />
                  <div className="h-full flex-1 bg-amber-400" title="متوسط (55-70)" />
                  <div className="h-full flex-1 bg-orange-500" title="بالا (70-85)" />
                  <div className="h-full flex-1 rounded-e-full bg-rose-700" title="خیلی بالا (> 85)" />
                </div>
              </div>
            </div>

            {/* GL Gauge */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-black">
                <span className="text-[var(--label)]">بار گلایسمی (GL)</span>
                <div className="text-[var(--label-2)] flex items-center gap-1">
                  <span>{glText}</span>
                  <span className="font-mono font-bold text-[11px]">({toFaNum(glValue)})</span>
                </div>
              </div>

              <div className="relative pt-3 pb-0.5">
                <div
                  className="absolute top-0 -translate-x-1/2 text-[10px] text-[var(--label)] transition-all duration-300 pointer-events-none"
                  style={{ left: `${glPercent}%` }}
                >
                  ▼
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden flex gap-0.5 bg-black/5 dark:bg-white/5 p-0.5">
                  <div className="h-full flex-1 rounded-s-full bg-emerald-600" title="خیلی کم (< 5)" />
                  <div className="h-full flex-1 bg-emerald-400" title="کم (5-10)" />
                  <div className="h-full flex-1 bg-amber-400" title="متوسط (10-15)" />
                  <div className="h-full flex-1 bg-orange-500" title="زیاد (15-20)" />
                  <div className="h-full flex-1 rounded-e-full bg-rose-700" title="خیلی زیاد (> 20)" />
                </div>
              </div>
            </div>
          </div>

          {/* Section: Extra Micronutrients Row */}
          <div className="space-y-2">
            <div className="text-xs font-black text-[var(--label)] text-right">
              مواد مغذی اضافی
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
              {microChips.map(m => (
                <div
                  key={m.labelEn}
                  className="shrink-0 px-3 py-2 rounded-xl bg-teal-500/5 dark:bg-teal-950/20 border border-teal-500/15 text-center min-w-[70px]"
                >
                  <span className="block text-[10px] font-bold text-teal-700 dark:text-teal-300">
                    {m.labelEn}
                  </span>
                  <span className="block text-xs font-black font-mono text-[var(--label)] mt-0.5">
                    {toFaNum(m.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Action Button */}
        <div className="p-4 border-t border-black/5 dark:border-white/5 bg-[var(--surface)] shrink-0">
          <button
            type="button"
            onClick={handleConfirm}
            className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition-all cursor-pointer active:scale-98"
          >
            <Icon name="check" size={18} />
            <span>ثبت در {MEAL_SLOTS[slotKey]?.labelFa || 'وعده'}</span>
          </button>
        </div>
      </motion.div>
    </div>
  )
}
