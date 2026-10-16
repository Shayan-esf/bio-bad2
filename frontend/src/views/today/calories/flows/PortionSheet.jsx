import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { FOOD_UNITS, MEAL_SLOTS, toFaNum } from '../../../../domains/calories/calorie-data.js'
import { computeFoodNutrients } from '../../../../domains/calories/calorie-model.js'
import Icon from '../../../../components/ui/Icon.jsx'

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
    initialAmount || foodItem?.defaultAmount || 1
  )

  const nutrients = useMemo(() => {
    if (!foodItem) return { grams: 0, kcal: 0, protein: 0, carbs: 0, fat: 0 }
    return computeFoodNutrients(foodItem, amount, selectedUnit)
  }, [foodItem, amount, selectedUnit])

  const availableUnits = useMemo(() => {
    return Object.values(FOOD_UNITS)
  }, [])

  const handleStep = (delta) => {
    const step = selectedUnit === 'grams' ? 10 : 0.5
    setAmount(prev => Math.max(step, Number((prev + delta * step).toFixed(1))))
  }

  const handleConfirm = () => {
    const logItem = {
      id: existingLogId || `log_${Date.now()}`,
      foodId: foodItem.id,
      nameFa: foodItem.nameFa,
      amount,
      unit: selectedUnit,
      grams: nutrients.grams,
      kcal: nutrients.kcal,
      protein: nutrients.protein,
      carbs: nutrients.carbs,
      fat: nutrients.fat,
      icon: foodItem.icon,
    }
    onSave(slotKey, logItem)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end md:justify-center items-center p-0 md:p-4 select-none" style={{ direction: 'rtl' }}>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="card select-none w-full max-w-md rounded-t-3xl md:rounded-3xl p-5 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/5">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl select-none">{foodItem?.icon || '🍲'}</span>
            <div>
              <h3 className="text-sm font-black text-[var(--label)] m-0">{foodItem?.nameFa}</h3>
              <p className="text-[11px] text-[var(--label-2)] font-medium mt-0.5">
                انتخاب واحد و مقدار مصرفی برای {MEAL_SLOTS[slotKey]?.labelFa}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="iconbtn cursor-pointer"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Live Nutrients Readout Card */}
        <div className="my-4 p-4 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-black tracking-wider">
              انرژی کل سهم
            </div>
            <div className="text-2xl font-black text-[var(--label)] mt-0.5 font-mono">
              {toFaNum(nutrients.kcal)}{' '}
              <span className="text-xs font-normal text-[var(--label-2)]">کالری</span>
            </div>
            <div className="text-[11px] text-[var(--label-2)] mt-0.5 font-medium">
              معادل با {toFaNum(nutrients.grams)} گرم
            </div>
          </div>

          <div className="flex items-center gap-3 text-center font-mono">
            <div>
              <div className="text-xs font-black text-sky-600 dark:text-sky-400">{toFaNum(nutrients.protein)}g</div>
              <div className="text-[9.5px] text-[var(--label-2)] font-bold">پروتئین</div>
            </div>
            <div>
              <div className="text-xs font-black text-amber-600 dark:text-amber-400">{toFaNum(nutrients.carbs)}g</div>
              <div className="text-[9.5px] text-[var(--label-2)] font-bold">کربو</div>
            </div>
            <div>
              <div className="text-xs font-black text-purple-600 dark:text-purple-400">{toFaNum(nutrients.fat)}g</div>
              <div className="text-[9.5px] text-[var(--label-2)] font-bold">چربی</div>
            </div>
          </div>
        </div>

        {/* Stepper Amount Control */}
        <div className="flex items-center justify-center gap-4 my-5">
          <motion.button
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={() => handleStep(-1)}
            className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 text-[var(--label)] font-black text-xl flex items-center justify-center transition-colors cursor-pointer"
          >
            -
          </motion.button>

          <div className="flex flex-col items-center min-w-[120px]">
            <span className="text-3xl font-black text-[var(--label)] font-mono tracking-tight">
              {toFaNum(amount)}
            </span>
            <span className="text-xs font-black text-[var(--label-2)] mt-1">
              {FOOD_UNITS[selectedUnit]?.labelFa}
            </span>
          </div>

          <motion.button
            whileTap={{ scale: 0.9 }}
            type="button"
            onClick={() => handleStep(1)}
            className="w-12 h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xl flex items-center justify-center transition-colors shadow-md shadow-emerald-600/20 cursor-pointer"
          >
            +
          </motion.button>
        </div>

        {/* Iranian Culinary Portion Units Selector */}
        <div className="mb-5">
          <label className="text-xs font-black text-[var(--label)] mb-2 block">
            واحد اندازه‌گیری:
          </label>
          <div className="grid grid-cols-4 gap-1.5 max-h-36 overflow-y-auto p-1">
            {availableUnits.map(unit => {
              const active = selectedUnit === unit.id
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => setSelectedUnit(unit.id)}
                  className={`py-2 px-1 rounded-xl text-xs font-bold transition-all text-center cursor-pointer ${
                    active
                      ? 'bg-emerald-600 text-white shadow-2xs font-black'
                      : 'bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  {unit.labelFa}
                </button>
              )
            })}
          </div>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={handleConfirm}
          className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all cursor-pointer active:scale-98"
        >
          <Icon name="check" size={18} />
          <span>ثبت در {MEAL_SLOTS[slotKey]?.labelFa}</span>
        </button>
      </motion.div>
    </div>
  )
}
