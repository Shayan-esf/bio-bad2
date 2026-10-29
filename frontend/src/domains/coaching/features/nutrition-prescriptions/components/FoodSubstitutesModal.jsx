import React, { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getFoodSubstitutes, formatSubstituteNote } from '../../../../nutrition/lib/calorie/calorie-substitutor.js'
import { fetchFoods } from '../../../../nutrition/lib/calorie/calorie-api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const SOURCE_TABS = [
  { id: 'all', label: 'همه منابع', icon: '⚡' },
  { id: 'animal', label: 'گوشت و ماکیان', icon: '🥩' },
  { id: 'seafood', label: 'ماهی و میگو', icon: '🐟' },
  { id: 'plant_vegan', label: 'گیاهی و وگان', icon: '🥗' },
  { id: 'dairy', label: 'لبنیات و تخم‌مرغ', icon: '🧀' },
]

export default function FoodSubstitutesModal({
  isOpen,
  onClose,
  sourceFood,
  onApplySubstitute,
  onAppendNote,
}) {
  const [activeTab, setActiveTab] = useState('all')
  const [copiedId, setCopiedId] = useState(null)
  const [apiCandidates, setApiCandidates] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!isOpen || !sourceFood) return
    let active = true
    setIsLoading(true)
    fetchFoods({
      onlyHighProtein: true,
      minProtein: 8,
      proteinSource: activeTab !== 'all' ? activeTab : 'all',
      sortBy: 'protein_desc',
      limit: 150
    })
      .then(res => {
        if (active && res?.foods) {
          setApiCandidates(res.foods)
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => { active = false }
  }, [isOpen, sourceFood, activeTab])

  const substitutes = useMemo(() => {
    if (!sourceFood) return []
    return getFoodSubstitutes(sourceFood, {
      candidates: apiCandidates,
      sourceFilter: activeTab,
      maxResults: 16
    })
  }, [sourceFood, activeTab, apiCandidates])

  if (!isOpen || !sourceFood) return null

  const handleCopyNote = (sub) => {
    const note = formatSubstituteNote(sub)
    if (onAppendNote) {
      onAppendNote(note)
    }
    navigator?.clipboard?.writeText?.(note).catch(() => {})
    setCopiedId(sub.food.id)
    setTimeout(() => setCopiedId(null), 1800)
  }

  const handleApply = (sub) => {
    if (onApplySubstitute) {
      onApplySubstitute({
        id: sub.food.id,
        name: sub.food.nameFa,
        amount: sub.matchedUnit
          ? `${toPersianDigits(sub.matchedAmount)} ${sub.matchedUnit.labelFa}`
          : `${toPersianDigits(sub.targetGrams)} گرم`,
        grams: sub.targetGrams,
        kcal: sub.kcal,
        protein: sub.protein,
        carbs: sub.carbs,
        fat: sub.fat,
        icon: sub.food.icon || '🍲',
        gi: sub.food.carbsPer100g > 15 ? 45 : 0,
      })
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
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-lg shadow-md shadow-emerald-500/25">
                🔄
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-[var(--label)] flex items-center gap-2">
                  <span>جایگزین‌های معادل پروتئین</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {apiCandidates?.length ? `${toPersianDigits(apiCandidates.length)} گزینه از کل دیتابیس` : 'دیتابیس جامع'}
                  </span>
                </h3>
                <p className="text-xs text-[var(--label-2)] mt-0.5">
                  محاسبه دقیق گرم جایگزین‌ها بر اساس حفظ پروتئین وعده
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

          {/* Current Source Food Card */}
          <div className="p-3.5 sm:p-4 mx-4 sm:mx-5 mt-4 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{sourceFood.icon || '🍲'}</span>
              <div>
                <div className="text-xs text-[var(--label-3)]">غذای مبدا جهت جایگزینی:</div>
                <div className="text-sm font-black text-[var(--label)]">
                  {sourceFood.name || sourceFood.nameFa}
                  <span className="text-xs font-normal text-[var(--label-2)] mr-2">
                    ({sourceFood.amount || `${toPersianDigits(sourceFood.grams || 100)} گرم`})
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-black">
                {toPersianDigits(sourceFood.protein || 0)}g پروتئین
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold">
                {toPersianDigits(sourceFood.kcal || 0)} kcal
              </span>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="px-4 sm:px-5 pt-3 pb-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {SOURCE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Substitutes List */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-2 space-y-2.5 divide-y divide-black/5 dark:divide-white/5">
            {substitutes.length === 0 ? (
              <div className="py-12 text-center text-xs text-[var(--label-3)]">
                هیچ غذای جایگزینی با پروتئین معادل در این دسته یافت نشد.
              </div>
            ) : (
              substitutes.map((sub) => {
                const isCopied = copiedId === sub.food.id
                return (
                  <div
                    key={sub.food.id}
                    className="pt-2.5 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-black/[0.02] dark:hover:bg-white/[0.02] p-2 rounded-2xl transition-all"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <span className="text-2xl mt-0.5">{sub.food.icon || '🥩'}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-black text-[var(--label)]">
                            {sub.food.nameFa}
                          </span>
                          <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-lg">
                            {toPersianDigits(sub.targetGrams)} گرم
                            {sub.matchedUnit && ` (${toPersianDigits(sub.matchedAmount)} ${sub.matchedUnit.labelFa})`}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5 mt-1 text-[11px] text-[var(--label-2)] font-mono">
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">
                            P: {toPersianDigits(sub.protein)}g
                          </span>
                          <span>•</span>
                          <span>{toPersianDigits(sub.kcal)} کالری</span>
                          <span>•</span>
                          <span className={sub.kcalDelta > 0 ? 'text-amber-600 font-bold' : sub.kcalDelta < 0 ? 'text-blue-600 font-bold' : 'text-emerald-600 font-bold'}>
                            {sub.kcalDelta > 0 ? `+${toPersianDigits(sub.kcalDelta)}` : toPersianDigits(sub.kcalDelta)} کالری
                          </span>
                          {sub.percentEnergy >= 0.7 && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-emerald-500/20 text-emerald-600 font-bold">
                              خالص {toPersianDigits(Math.round(sub.percentEnergy * 100))}٪
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleCopyNote(sub)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer border ${
                          isCopied
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-[var(--surface-2)] text-[var(--label-2)] border-black/10 dark:border-white/10 hover:border-emerald-500'
                        }`}
                        title="کپی متن جایگزین برای توضیحات مربی"
                      >
                        <span>{isCopied ? '✓ افزوده شد' : '📋 متن معادل'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApply(sub)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-all cursor-pointer shadow-xs active:scale-95 flex items-center gap-1"
                      >
                        <span>جایگزینی</span>
                        <span>🔄</span>
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Footer note */}
          <div className="p-3 border-t border-black/5 dark:border-white/5 bg-[var(--surface-2)] text-center text-[11px] text-[var(--label-3)]">
            محاسبه مقادیر جایگزین با تطبیق دقیق سهم پروتئین بر پایه دیتاست ۱۵,۸۵۵ غذایی و فیتنس انجام شده است.
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
