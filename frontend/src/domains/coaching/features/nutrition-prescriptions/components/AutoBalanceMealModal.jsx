import React, { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { autoBalanceMeal } from '../../../../nutrition/lib/calorie/calorie-balancer.js'
import { fetchFoods } from '../../../../nutrition/lib/calorie/calorie-api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const STRATEGIES = [
  { id: 'clean_bulk', label: 'حجم پاک (پروتئین + کربو کامل)', icon: '💪' },
  { id: 'lean_cut', label: 'کات مسابقه‌ای (تراکم پروتئین بالا)', icon: '🔥' },
  { id: 'plant_powered', label: 'ورزشکاری گیاهی (وگان)', icon: '🌱' },
  { id: 'keto', label: 'کتوژنیک ورزشی (کم‌کربو)', icon: '🥑' },
]

export default function AutoBalanceMealModal({
  isOpen,
  onClose,
  initialTargetProtein = 45,
  initialTargetKcal = 550,
  mealTitle = 'وعده',
  onAddItems,
}) {
  const [strategy, setStrategy] = useState('clean_bulk')
  const [targetProtein, setTargetProtein] = useState(initialTargetProtein || 45)
  const [targetKcal, setTargetKcal] = useState(initialTargetKcal || 550)
  const [dbProteins, setDbProteins] = useState(null)
  const [dbCarbs, setDbCarbs] = useState(null)

  useEffect(() => {
    if (!isOpen) return
    let active = true
    Promise.all([
      fetchFoods({ onlyHighProtein: true, minProtein: 14, limit: 100 }),
      fetchFoods({ category: 'bread_grains', limit: 60 }),
    ]).then(([resP, resC]) => {
      if (active) {
        if (resP?.foods?.length) setDbProteins(resP.foods)
        if (resC?.foods?.length) setDbCarbs(resC.foods)
      }
    }).catch(() => {})
    return () => { active = false }
  }, [isOpen])

  const solutions = useMemo(() => {
    return autoBalanceMeal({
      targetProtein: Number(targetProtein) || 40,
      targetKcal: Number(targetKcal) || 500,
      strategy,
      customProteinCandidates: dbProteins,
      customCarbCandidates: dbCarbs
    })
  }, [targetProtein, targetKcal, strategy, dbProteins, dbCarbs])

  if (!isOpen) return null

  const handleApplySolution = (sol) => {
    if (onAddItems) {
      const items = [
        {
          id: `bal_${Date.now()}_1`,
          name: sol.food1.nameFa,
          amount: `${toPersianDigits(sol.food1.grams)} گرم`,
          grams: sol.food1.grams,
          kcal: sol.food1.kcal,
          protein: sol.food1.protein,
          carbs: sol.food1.carbs,
          fat: sol.food1.fat,
          icon: sol.food1.icon || '🍗',
          gi: sol.food1.carbs > 15 ? 50 : 0,
        },
        {
          id: `bal_${Date.now()}_2`,
          name: sol.food2.nameFa,
          amount: `${toPersianDigits(sol.food2.grams)} گرم`,
          grams: sol.food2.grams,
          kcal: sol.food2.kcal,
          protein: sol.food2.protein,
          carbs: sol.food2.carbs,
          fat: sol.food2.fat,
          icon: sol.food2.icon || '🍚',
          gi: sol.food2.carbs > 15 ? 55 : 0,
        }
      ]
      onAddItems(items)
      onClose()
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-[var(--surface-1)] border border-black/10 dark:border-white/10 shadow-2xl overflow-hidden text-[var(--label)]"
          dir="rtl"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-black/5 dark:border-white/5 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-blue-500/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center text-xl shadow-md shadow-emerald-500/25">
                ⚡
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-[var(--label)] flex items-center gap-2">
                  <span>چینش خودکار هوشمند وعده ورزشی</span>
                </h3>
                <p className="text-xs text-[var(--label-2)] mt-0.5">
                  محاسبه دقیق گرم پروتئین و کربوهیدرات بر پایه حل دو متغیره ماکرو برای {mealTitle}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--label-2)] flex items-center justify-center text-sm cursor-pointer transition-all"
            >
              ✕
            </button>
          </div>

          {/* Inputs & Strategy */}
          <div className="p-4 sm:p-5 space-y-4 border-b border-black/5 dark:border-white/5 bg-[var(--surface-2)]">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                  هدف پروتئین وعده (گرم)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="15"
                    max="100"
                    step="5"
                    value={targetProtein}
                    onChange={(e) => setTargetProtein(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-1)] border border-black/10 dark:border-white/10 font-mono font-bold text-sm text-[var(--label)] text-center focus:outline-emerald-500"
                  />
                  <span className="text-xs text-[var(--label-3)] shrink-0">گرم P</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                  سقف کالری وعده (kcal)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="200"
                    max="1200"
                    step="25"
                    value={targetKcal}
                    onChange={(e) => setTargetKcal(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-1)] border border-black/10 dark:border-white/10 font-mono font-bold text-sm text-[var(--label)] text-center focus:outline-emerald-500"
                  />
                  <span className="text-xs text-[var(--label-3)] shrink-0">kcal</span>
                </div>
              </div>
            </div>

            {/* Strategy selector */}
            <div>
              <div className="text-xs font-bold text-[var(--label-2)] mb-2">استراتژی ورزشی وعده:</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {STRATEGIES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStrategy(s.id)}
                    className={`p-2 rounded-xl text-[11px] font-black transition-all flex items-center gap-1.5 justify-center cursor-pointer border ${
                      strategy === s.id
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-[var(--surface-1)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:border-emerald-500/50'
                    }`}
                  >
                    <span>{s.icon}</span>
                    <span className="truncate">{s.label.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Solutions List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            <div className="text-xs font-black text-[var(--label)] flex items-center justify-between">
              <span>ترکیب‌های مهندسی‌شده پیشنهادی:</span>
              <span className="text-[11px] text-[var(--label-3)]">
                {toPersianDigits(solutions.length)} پیشنهاد با خطای زیر ۵٪
              </span>
            </div>

            {solutions.length === 0 ? (
              <div className="py-12 text-center text-xs text-[var(--label-3)]">
                با مقادیر وارد شده ترکیب متعادلی یافت نشد. کالری یا پروتئین هدف را تنظیم کنید.
              </div>
            ) : (
              solutions.map((sol, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl border border-black/10 dark:border-white/10 bg-[var(--surface-1)] hover:border-emerald-500/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    {/* Food 1 */}
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-base">{sol.food1.icon || '🍗'}</span>
                      <span className="font-black text-[var(--label)]">{sol.food1.nameFa}</span>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md text-[11px]">
                        {toPersianDigits(sol.food1.grams)} گرم
                      </span>
                      <span className="text-[11px] text-[var(--label-3)] font-mono">
                        ({toPersianDigits(sol.food1.protein)}g P, {toPersianDigits(sol.food1.kcal)} kcal)
                      </span>
                    </div>

                    {/* Food 2 */}
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-base">{sol.food2.icon || '🍚'}</span>
                      <span className="font-black text-[var(--label)]">{sol.food2.nameFa}</span>
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md text-[11px]">
                        {toPersianDigits(sol.food2.grams)} گرم
                      </span>
                      <span className="text-[11px] text-[var(--label-3)] font-mono">
                        ({toPersianDigits(sol.food2.carbs)}g C, {toPersianDigits(sol.food2.kcal)} kcal)
                      </span>
                    </div>

                    {/* Match stats */}
                    <div className="flex items-center gap-2 text-[10.5px] font-mono font-bold text-[var(--label-2)] pt-1">
                      <span className="text-emerald-600 dark:text-emerald-400">
                        مجموع پروتئین: {toPersianDigits(sol.actualProtein)}g
                      </span>
                      <span>•</span>
                      <span className="text-amber-600 dark:text-amber-400">
                        مجموع کالری: {toPersianDigits(sol.actualKcal)} kcal
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleApplySolution(sol)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-all cursor-pointer shadow-xs active:scale-95 flex items-center justify-center gap-1.5 shrink-0"
                  >
                    <span>افزودن به وعده</span>
                    <span>✓</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
