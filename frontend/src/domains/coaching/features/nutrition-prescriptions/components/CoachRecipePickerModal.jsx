import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { DEFAULT_HEALTHY_RECIPES } from '../lib/nutrition-monitoring-model.js'

const fa = toPersianDigits

const MEAL_SLOTS = [
  { key: 'breakfast', label: 'صبحانه' },
  { key: 'lunch', label: 'ناهار' },
  { key: 'dinner', label: 'شام' },
  { key: 'snack', label: 'میان‌وعده' },
]

export default function CoachRecipePickerModal({
  isOpen,
  onClose,
  onSelectRecipe,
  coachRecipes = [],
  targetMealKey = 'lunch',
  onCreateNewRecipe,
}) {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [activeSlot, setActiveSlot] = useState(targetMealKey)
  const [previewRecipe, setPreviewRecipe] = useState(null)

  const allRecipes = useMemo(() => {
    const customList = (coachRecipes || []).map(r => {
      const payload = r.payload || r
      return {
        ...payload,
        id: r.id || payload.id,
        title: r.title || payload.title,
        isCustomCoachRecipe: true,
      }
    })
    return [...customList, ...DEFAULT_HEALTHY_RECIPES]
  }, [coachRecipes])

  const filtered = useMemo(() => {
    let list = allRecipes

    if (selectedCategory !== 'all') {
      list = list.filter(r => r.mealCategory === selectedCategory)
    }

    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter(r => {
        const title = (r.title || '').toLowerCase()
        const tip = (r.coachTip || '').toLowerCase()
        return title.includes(q) || tip.includes(q)
      })
    }

    return list
  }, [allRecipes, selectedCategory, search])

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs select-text overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-3xl p-4 sm:p-6 w-full max-w-2xl space-y-4 text-start font-sans my-auto max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-[var(--amber)]/15 border border-[var(--amber)]/30 text-[var(--amber)] flex items-center justify-center shrink-0">
                <Icon name="folder" size={20} />
              </div>
              <div>
                <h3 className="text-[14.5px] font-black text-[var(--label)] m-0">
                  انتخاب دستور پخت و افزودن به برنامه
                </h3>
                <p className="text-[11.5px] text-[var(--label-2)] mt-0.5 font-medium">
                  دستورهای اختصاصی مربی و پیشنهادات رژیمی سالم
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label-3)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer transition-colors"
            >
              <Icon name="x" size={16} />
            </button>
          </div>

          {/* Search, Target Slot & Action Rail */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Icon
                name="search"
                size={15}
                className="absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
              />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="جستجو در دستورهای پخت و مواد لازم..."
                className="w-full bg-[var(--surface-2)] border border-[var(--sep)] rounded-xl ps-9 pe-3 py-2 text-[12.5px] text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-hidden focus:border-[var(--amber)]"
              />
            </div>

            {/* Target Meal Slot selector */}
            <div className="flex items-center gap-1.5 bg-[var(--surface-2)] border border-[var(--sep)] p-1 rounded-xl shrink-0">
              <span className="text-[11px] font-bold text-[var(--label-3)] px-1">وعده مقصد:</span>
              {MEAL_SLOTS.map(slot => (
                <button
                  key={slot.key}
                  type="button"
                  onClick={() => setActiveSlot(slot.key)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                    activeSlot === slot.key
                      ? 'bg-[var(--amber)] text-[#20160a]'
                      : 'text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  {slot.label}
                </button>
              ))}
            </div>

            {onCreateNewRecipe && (
              <button
                type="button"
                onClick={() => {
                  onClose?.()
                  onCreateNewRecipe?.()
                }}
                className="px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--amber)]/40 text-[var(--amber)] text-[12px] font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[var(--amber)]/10"
              >
                <Icon name="plus" size={14} />
                <span className="whitespace-nowrap">ساخت دستور جدید</span>
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11.5px]">
            {[
              { id: 'all', label: 'همه دستورها' },
              { id: 'breakfast', label: 'صبحانه' },
              { id: 'lunch', label: 'ناهار' },
              { id: 'dinner', label: 'شام' },
              { id: 'snack', label: 'میان‌وعده' },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  selectedCategory === tab.id
                    ? 'bg-[var(--amber)]/15 border border-[var(--amber)] text-[var(--amber)]'
                    : 'bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label-2)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Recipe List */}
          <div className="space-y-2.5 max-h-80 overflow-y-auto pe-1">
            {filtered.length === 0 ? (
              <div className="py-8 text-center text-[var(--label-3)] text-[12.5px]">
                دستور پختی مطابق با جستجوی شما یافت نشد.
              </div>
            ) : (
              filtered.map(recipe => (
                <div
                  key={recipe.id}
                  className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3.5 space-y-2 hover:border-[var(--amber)]/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13px] font-black text-[var(--label)]">
                          {recipe.title}
                        </span>
                        {recipe.isCustomCoachRecipe && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[var(--amber)]/20 text-[var(--amber)] border border-[var(--amber)]/30">
                            دستور اختصاصی مربی
                          </span>
                        )}
                        <span className="text-[11px] text-[var(--label-3)]">
                          ⏱ {fa(recipe.prepTime || recipe.cookTime || '۱۵ دقیقه')}
                        </span>
                      </div>
                      {recipe.coachTip && (
                        <p className="text-[11px] text-[var(--label-2)] line-clamp-1">
                          💡 {recipe.coachTip}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      data-testid={`select-recipe-btn-${recipe.id}`}
                      onClick={() => {
                        onSelectRecipe?.(recipe, activeSlot)
                        onClose?.()
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-[var(--amber)] text-[#20160a] text-[11.5px] font-black shrink-0 cursor-pointer shadow-xs hover:brightness-105 active:scale-[0.98] transition-all flex items-center gap-1"
                    >
                      <Icon name="plus" size={13} />
                      <span>افزودن به {MEAL_SLOTS.find(s => s.key === activeSlot)?.label}</span>
                    </button>
                  </div>

                  {/* Macros Strip */}
                  <div className="flex items-center gap-3 text-[11.5px] font-extrabold tabular-nums pt-1 border-t border-[var(--sep)]">
                    <span className="text-[var(--amber)]">{fa(recipe.kcal || 0)} kcal</span>
                    <span className="text-emerald-500">{fa(recipe.protein || 0)}g پروتئین</span>
                    <span className="text-amber-500">{fa(recipe.carbs || 0)}g کربوهیدرات</span>
                    <span className="text-rose-500">{fa(recipe.fat || 0)}g چربی</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
