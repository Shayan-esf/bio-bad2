import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { FOOD_UNITS, MEAL_SLOTS, toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import { computeFoodNutrients } from '@domains/nutrition/features/calories/calorie-model.js'
import Icon from '@shared/ui/Icon.jsx'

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

  const defaultSaladImg = 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80'
  const displayImage = foodItem?.image || defaultSaladImg

  const micros = foodItem?.micronutrients || {
    gi: 15,
    gl: 1,
    gi_level: 'very_low',
    calcium: 30,
    zinc: 0.2,
    iron: 0.3,
    magnesium: 10,
    vitamin_k: 40,
    vitamin_c: 12,
    vitamin_a: 70,
    vitamin_b6: 0.1,
    potassium: 180,
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end md:justify-center items-center p-0 md:p-4 select-none" style={{ direction: 'rtl' }}>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="card select-none w-full max-w-lg rounded-t-3xl md:rounded-3xl p-0 overflow-hidden shadow-2xl bg-[var(--surface)] border border-black/5 dark:border-white/10 flex flex-col max-h-[92vh]"
      >
        {/* Top Image Header with floating close button */}
        <div className="relative w-full h-44 sm:h-52 bg-slate-900 overflow-hidden shrink-0">
          <img
            src={displayImage}
            alt={foodItem?.nameFa || 'غذا'}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = defaultSaladImg
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />

          {/* Circular Close Button (top-right in screenshot) */}
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/80 dark:bg-black/60 backdrop-blur-md text-gray-800 dark:text-gray-100 flex items-center justify-center shadow-md hover:bg-white dark:hover:bg-black transition-all cursor-pointer z-10"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* Food Title & Amount/Unit Controls Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-xl sm:text-2xl font-black text-[var(--label)] m-0 leading-tight">
              {foodItem?.nameFa || 'سالاد فصل'}
            </h2>

            {/* Inputs: Amount and Unit Dropdown */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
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

          {/* Section: Nutritional Values (Card Box) */}
          <div className="rounded-2xl bg-[var(--surface-2)]/60 dark:bg-white/[0.02] border border-black/5 dark:border-white/5 p-4">
            <div className="flex items-center justify-end gap-1.5 text-xs font-black text-[var(--label)] mb-3">
              <span>ارزش غذایی ({toFaNum(nutrients.grams || 100)} گرم)</span>
              <span className="text-amber-500 text-sm">🔥</span>
            </div>

            {/* 2x4 Nutrients Grid */}
            <div className="grid grid-cols-4 gap-2">
              {/* Row 1 */}
              <div className="rounded-xl p-2.5 bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 shadow-2xs flex flex-col items-center justify-center text-center">
                <span className="text-base select-none">🔥</span>
                <span className="text-[10px] font-bold text-[var(--label-2)] mt-0.5">کالری</span>
                <span className="text-xs font-black font-mono text-[var(--label)] mt-0.5">
                  kcal {toFaNum(nutrients.kcal)}
                </span>
              </div>

              <div className="rounded-xl p-2.5 bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 shadow-2xs flex flex-col items-center justify-center text-center">
                <span className="text-base select-none">🥩</span>
                <span className="text-[10px] font-bold text-[var(--label-2)] mt-0.5">پروتئین</span>
                <span className="text-xs font-black font-mono text-[var(--label)] mt-0.5">
                  g {toFaNum(nutrients.protein)}
                </span>
              </div>

              <div className="rounded-xl p-2.5 bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 shadow-2xs flex flex-col items-center justify-center text-center">
                <span className="text-base select-none">🌾</span>
                <span className="text-[10px] font-bold text-[var(--label-2)] mt-0.5">کربو</span>
                <span className="text-xs font-black font-mono text-[var(--label)] mt-0.5">
                  g {toFaNum(nutrients.carbs)}
                </span>
              </div>

              <div className="rounded-xl p-2.5 bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 shadow-2xs flex flex-col items-center justify-center text-center">
                <span className="text-base select-none">💧</span>
                <span className="text-[10px] font-bold text-[var(--label-2)] mt-0.5">چربی</span>
                <span className="text-xs font-black font-mono text-[var(--label)] mt-0.5">
                  g {toFaNum(nutrients.fat)}
                </span>
              </div>

              {/* Row 2 */}
              <div className="rounded-xl p-2.5 bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 shadow-2xs flex flex-col items-center justify-center text-center">
                <span className="text-base select-none">🍃</span>
                <span className="text-[10px] font-bold text-[var(--label-2)] mt-0.5">فیبر</span>
                <span className="text-xs font-black font-mono text-[var(--label)] mt-0.5">
                  g {toFaNum(nutrients.fiber ?? 1.5)}
                </span>
              </div>

              <div className="rounded-xl p-2.5 bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 shadow-2xs flex flex-col items-center justify-center text-center">
                <span className="text-base select-none">🍬</span>
                <span className="text-[10px] font-bold text-[var(--label-2)] mt-0.5">قند</span>
                <span className="text-xs font-black font-mono text-[var(--label)] mt-0.5">
                  g {toFaNum(nutrients.sugar ?? 2.5)}
                </span>
              </div>

              <div className="rounded-xl p-2.5 bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 shadow-2xs flex flex-col items-center justify-center text-center">
                <span className="text-base select-none">🧁</span>
                <span className="text-[10px] font-bold text-[var(--label-2)] mt-0.5">سدیم</span>
                <span className="text-xs font-black font-mono text-[var(--label)] mt-0.5">
                  mg {toFaNum(nutrients.sodium ?? 120)}
                </span>
              </div>

              <div className="rounded-xl p-2.5 bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 shadow-2xs flex flex-col items-center justify-center text-center">
                <span className="text-base select-none">🤍</span>
                <span className="text-[10px] font-bold text-[var(--label-2)] mt-0.5">کلسترول</span>
                <span className="text-xs font-black font-mono text-[var(--label)] mt-0.5">
                  mg {toFaNum(nutrients.cholesterol ?? 0.0)}
                </span>
              </div>
            </div>
          </div>

          {/* Section: Extra Micronutrients Chips */}
          <div className="space-y-2">
            <div className="text-xs font-black text-[var(--label)] text-right">
              مواد مغذی اضافی (در ۱۰۰ گرم)
            </div>

            <div className="flex flex-wrap gap-1.5 justify-end">
              {micros.gi_level && (
                <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#E6F8F6] text-[#00796B] dark:bg-teal-950/40 dark:text-teal-300 border border-teal-500/15 font-mono">
                  Gi Level: {micros.gi_level}
                </span>
              )}
              {micros.calcium != null && (
                <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#E6F8F6] text-[#00796B] dark:bg-teal-950/40 dark:text-teal-300 border border-teal-500/15 font-mono">
                  Calcium: {micros.calcium}
                </span>
              )}
              {micros.zinc != null && (
                <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#E6F8F6] text-[#00796B] dark:bg-teal-950/40 dark:text-teal-300 border border-teal-500/15 font-mono">
                  Zinc: {micros.zinc}
                </span>
              )}
              {micros.iron != null && (
                <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#E6F8F6] text-[#00796B] dark:bg-teal-950/40 dark:text-teal-300 border border-teal-500/15 font-mono">
                  Iron: {micros.iron}
                </span>
              )}
              {micros.gl != null && (
                <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#E6F8F6] text-[#00796B] dark:bg-teal-950/40 dark:text-teal-300 border border-teal-500/15 font-mono">
                  Gl: {micros.gl}
                </span>
              )}
              {micros.gi != null && (
                <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#E6F8F6] text-[#00796B] dark:bg-teal-950/40 dark:text-teal-300 border border-teal-500/15 font-mono">
                  Gi: {micros.gi}
                </span>
              )}
              {micros.magnesium != null && (
                <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#E6F8F6] text-[#00796B] dark:bg-teal-950/40 dark:text-teal-300 border border-teal-500/15 font-mono">
                  Magnesium: {micros.magnesium}
                </span>
              )}
              {micros.vitamin_k != null && (
                <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#E6F8F6] text-[#00796B] dark:bg-teal-950/40 dark:text-teal-300 border border-teal-500/15 font-mono">
                  Vitamin K: {micros.vitamin_k}
                </span>
              )}
              {micros.vitamin_c != null && (
                <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#E6F8F6] text-[#00796B] dark:bg-teal-950/40 dark:text-teal-300 border border-teal-500/15 font-mono">
                  Vitamin C: {micros.vitamin_c}
                </span>
              )}
              {micros.vitamin_a != null && (
                <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#E6F8F6] text-[#00796B] dark:bg-teal-950/40 dark:text-teal-300 border border-teal-500/15 font-mono">
                  Vitamin A: {micros.vitamin_a}
                </span>
              )}
              {micros.vitamin_b6 != null && (
                <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#E6F8F6] text-[#00796B] dark:bg-teal-950/40 dark:text-teal-300 border border-teal-500/15 font-mono">
                  Vitamin B6: {micros.vitamin_b6}
                </span>
              )}
              {micros.potassium != null && (
                <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-[#E6F8F6] text-[#00796B] dark:bg-teal-950/40 dark:text-teal-300 border border-teal-500/15 font-mono">
                  Potassium: {micros.potassium}
                </span>
              )}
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
