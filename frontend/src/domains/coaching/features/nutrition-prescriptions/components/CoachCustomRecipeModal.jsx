import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { calculateRecipeTotals } from '../lib/nutrition-monitoring-model.js'

const fa = toPersianDigits

const MEAL_CATEGORIES = [
  { id: 'breakfast', label: 'صبحانه', icon: 'sun' },
  { id: 'lunch', label: 'ناهار', icon: 'coffee' },
  { id: 'dinner', label: 'شام', icon: 'moon' },
  { id: 'snack', label: 'میان‌وعده', icon: 'apple' },
  { id: 'pre_post', label: 'قبل/بعد تمرین', icon: 'zap' },
]

export default function CoachCustomRecipeModal({
  isOpen,
  onClose,
  onSave,
  initialRecipe = null,
}) {
  const [title, setTitle] = useState(initialRecipe?.title || '')
  const [mealCategory, setMealCategory] = useState(initialRecipe?.mealCategory || 'lunch')
  const [prepTime, setPrepTime] = useState(initialRecipe?.prepTime || '۱۵ دقیقه')
  const [cookTime, setCookTime] = useState(initialRecipe?.cookTime || '۲۰ دقیقه')
  const [difficulty, setDifficulty] = useState(initialRecipe?.difficulty || 'ساده')
  const [coachTip, setCoachTip] = useState(initialRecipe?.coachTip || '')
  const [saveToCoachLibrary, setSaveToCoachLibrary] = useState(true)

  // Ingredients state
  const [ingredients, setIngredients] = useState(
    initialRecipe?.ingredients || [
      { id: 'ing_1', name: '', amount: '۱۰۰ گرم', kcal: 150, protein: 20, carbs: 5, fat: 3 },
    ]
  )

  // Instructions state
  const [instructions, setInstructions] = useState(
    initialRecipe?.instructions || ['مواد را با هم ترکیب و طبق زمان تعیین شده بپزید.']
  )

  const totals = useMemo(() => calculateRecipeTotals(ingredients), [ingredients])

  const handleAddIngredient = () => {
    setIngredients(prev => [
      ...prev,
      {
        id: `ing_${Date.now()}`,
        name: '',
        amount: '۱۰۰ گرم',
        kcal: 100,
        protein: 10,
        carbs: 10,
        fat: 2,
      },
    ])
  }

  const handleUpdateIngredient = (idx, field, val) => {
    setIngredients(prev => {
      const next = [...prev]
      next[idx] = { ...next[idx], [field]: val }
      return next
    })
  }

  const handleRemoveIngredient = idx => {
    setIngredients(prev => prev.filter((_, i) => i !== idx))
  }

  const handleAddInstruction = () => {
    setInstructions(prev => [...prev, ''])
  }

  const handleUpdateInstruction = (idx, val) => {
    setInstructions(prev => {
      const next = [...prev]
      next[idx] = val
      return next
    })
  }

  const handleRemoveInstruction = idx => {
    setInstructions(prev => prev.filter((_, i) => i !== idx))
  }

  const handleSaveRecipe = () => {
    if (!title.trim()) return

    const validIngredients = ingredients.filter(i => i.name.trim().length > 0)
    const validInstructions = instructions.filter(s => typeof s === 'string' && s.trim().length > 0)

    const compiledRecipe = {
      id: initialRecipe?.id || `rec_${Date.now()}`,
      title: title.trim(),
      mealCategory,
      prepTime,
      cookTime,
      difficulty,
      coachTip: coachTip.trim(),
      ingredients: validIngredients.length > 0 ? validIngredients : ingredients,
      instructions: validInstructions.length > 0 ? validInstructions : ['سرو گرم یا خنک طبق میل'],
      kcal: totals.kcal,
      protein: totals.protein,
      carbs: totals.carbs,
      fat: totals.fat,
      isCustomCoachRecipe: true,
      createdAt: new Date().toISOString(),
    }

    onSave?.(compiledRecipe, saveToCoachLibrary)
    onClose?.()
  }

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
                <Icon name="apple" size={20} />
              </div>
              <div>
                <h3 className="text-[14.5px] font-black text-[var(--label)] m-0">
                  ساخت دستور پخت و غذای اختصاصی مربی
                </h3>
                <p className="text-[11.5px] text-[var(--label-2)] mt-0.5 font-medium">
                  دستور اختصاصی خود را بسازید و مستقیماً در رژیم شاگرد استفاده کنید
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

          {/* Form Fields */}
          <div className="space-y-4 text-[13px]">
            {/* Title & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-bold text-[var(--label-2)] mb-1.5">
                  عنوان دستور پخت <span className="text-[var(--red)]">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="مثال: فیله مرغ تنوری با سس خردل و کینوا"
                  className="w-full bg-[var(--surface-2)] border border-[var(--sep)] rounded-xl px-3 py-2.5 text-[13px] font-bold text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-hidden focus:border-[var(--amber)]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-bold text-[var(--label-2)] mb-1.5">
                  دسته‌بندی وعده
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {MEAL_CATEGORIES.slice(0, 3).map(c => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setMealCategory(c.id)}
                      className={`py-2 px-2 rounded-xl text-[11.5px] font-bold border transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                        mealCategory === c.id
                          ? 'border-[var(--amber)] bg-[var(--amber)]/15 text-[var(--amber)]'
                          : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                      }`}
                    >
                      <Icon name={c.icon} size={13} />
                      <span>{c.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Timing & Difficulty */}
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-[var(--label-3)] mb-1">
                  زمان آماده‌سازی
                </label>
                <input
                  type="text"
                  value={prepTime}
                  onChange={e => setPrepTime(e.target.value)}
                  placeholder="۱۰ دقیقه"
                  className="w-full bg-[var(--surface-2)] border border-[var(--sep)] rounded-xl px-2.5 py-2 text-[12px] text-[var(--label)]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[var(--label-3)] mb-1">
                  زمان پخت
                </label>
                <input
                  type="text"
                  value={cookTime}
                  onChange={e => setCookTime(e.target.value)}
                  placeholder="۲۰ دقیقه"
                  className="w-full bg-[var(--surface-2)] border border-[var(--sep)] rounded-xl px-2.5 py-2 text-[12px] text-[var(--label)]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[var(--label-3)] mb-1">
                  درجه سختی
                </label>
                <select
                  value={difficulty}
                  onChange={e => setDifficulty(e.target.value)}
                  className="w-full bg-[var(--surface-2)] border border-[var(--sep)] rounded-xl px-2.5 py-2 text-[12px] text-[var(--label)] cursor-pointer"
                >
                  <option value="ساده">ساده</option>
                  <option value="متوسط">متوسط</option>
                  <option value="پیشرفته">پیشرفته</option>
                </select>
              </div>
            </div>

            {/* Dynamic Calculated Nutrition Summary Banner */}
            <div className="rounded-2xl border border-[var(--amber)]/25 bg-[var(--amber)]/8 p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Icon name="activity" size={16} className="text-[var(--amber)]" />
                <span className="text-[12px] font-black text-[var(--label)]">مجموع ارزش غذایی:</span>
              </div>
              <div className="flex items-center gap-3 text-[12px] font-extrabold tabular-nums">
                <span className="text-[var(--amber)]">{fa(totals.kcal)} کیلوکالری</span>
                <span className="text-emerald-500">{fa(totals.protein)}g پروتئین</span>
                <span className="text-amber-500">{fa(totals.carbs)}g کربوهیدرات</span>
                <span className="text-rose-500">{fa(totals.fat)}g چربی</span>
              </div>
            </div>

            {/* Ingredients Section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-black text-[var(--label)]">
                  مواد لازم و ترکیبات
                </span>
                <button
                  type="button"
                  onClick={handleAddIngredient}
                  className="text-[11px] font-bold text-[var(--amber)] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Icon name="plus" size={13} />
                  <span>افزودن قلم جدید</span>
                </button>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pe-1">
                {ingredients.map((ing, idx) => (
                  <div
                    key={ing.id || idx}
                    className="grid grid-cols-12 gap-1.5 items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-2"
                  >
                    <input
                      type="text"
                      value={ing.name}
                      onChange={e => handleUpdateIngredient(idx, 'name', e.target.value)}
                      placeholder="نام ماده (مثلا فیله مرغ)"
                      className="col-span-4 bg-transparent border-none text-[12px] font-bold text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-hidden"
                    />
                    <input
                      type="text"
                      value={ing.amount}
                      onChange={e => handleUpdateIngredient(idx, 'amount', e.target.value)}
                      placeholder="مقدار"
                      className="col-span-2 bg-transparent border-none text-[11px] text-[var(--label-2)] focus:outline-hidden"
                    />
                    <div className="col-span-5 flex items-center gap-1 text-[11px] font-bold">
                      <input
                        type="number"
                        value={ing.kcal}
                        onChange={e => handleUpdateIngredient(idx, 'kcal', e.target.value)}
                        placeholder="کالری"
                        title="کیلوکالری"
                        className="w-12 bg-[var(--surface-3)] rounded-lg px-1 py-1 text-center text-[var(--amber)]"
                      />
                      <input
                        type="number"
                        value={ing.protein}
                        onChange={e => handleUpdateIngredient(idx, 'protein', e.target.value)}
                        placeholder="پروتئین"
                        title="گرم پروتئین"
                        className="w-10 bg-[var(--surface-3)] rounded-lg px-1 py-1 text-center text-emerald-500"
                      />
                      <input
                        type="number"
                        value={ing.carbs}
                        onChange={e => handleUpdateIngredient(idx, 'carbs', e.target.value)}
                        placeholder="کربوهیدرات"
                        title="گرم کربوهیدرات"
                        className="w-10 bg-[var(--surface-3)] rounded-lg px-1 py-1 text-center text-amber-500"
                      />
                      <input
                        type="number"
                        value={ing.fat}
                        onChange={e => handleUpdateIngredient(idx, 'fat', e.target.value)}
                        placeholder="چربی"
                        title="گرم چربی"
                        className="w-10 bg-[var(--surface-3)] rounded-lg px-1 py-1 text-center text-rose-500"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveIngredient(idx)}
                      className="col-span-1 text-[var(--label-3)] hover:text-[var(--red)] flex items-center justify-center cursor-pointer"
                    >
                      <Icon name="x" size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Preparation Steps Instructions */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-black text-[var(--label)]">
                  مراحل تهیه و پخت
                </span>
                <button
                  type="button"
                  onClick={handleAddInstruction}
                  className="text-[11px] font-bold text-[var(--amber)] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Icon name="plus" size={13} />
                  <span>افزودن مرحله</span>
                </button>
              </div>

              <div className="space-y-1.5 max-h-36 overflow-y-auto pe-1">
                {instructions.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[var(--surface-3)] text-[10.5px] font-black flex items-center justify-center text-[var(--label-2)] shrink-0">
                      {fa(idx + 1)}
                    </span>
                    <input
                      type="text"
                      value={step}
                      onChange={e => handleUpdateInstruction(idx, e.target.value)}
                      placeholder={`مرحله ${fa(idx + 1)} آماده‌سازی...`}
                      className="flex-1 bg-[var(--surface-2)] border border-[var(--sep)] rounded-xl px-2.5 py-1.5 text-[12px] text-[var(--label)] focus:outline-hidden"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveInstruction(idx)}
                      className="text-[var(--label-3)] hover:text-[var(--red)] cursor-pointer"
                    >
                      <Icon name="trash" size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Coach Tips */}
            <div>
              <label className="block text-[11.5px] font-bold text-[var(--label-2)] mb-1">
                نکته اختصاصی مربی (توصیه طلایی یا هشدارهای آلرژی)
              </label>
              <textarea
                value={coachTip}
                onChange={e => setCoachTip(e.target.value)}
                rows={2}
                placeholder="مثال: مناسب وعده بعد از تمرین قدرتی سنگین؛ در صورت حساسیت به لبنیات با شیر سویا جایگزین شود."
                className="w-full bg-[var(--surface-2)] border border-[var(--sep)] rounded-xl p-2.5 text-[12px] text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-hidden"
              />
            </div>

            {/* Save to Coach Bank Checkbox */}
            <label className="flex items-center gap-2.5 cursor-pointer select-none bg-[var(--surface-2)] border border-[var(--sep)] p-2.5 rounded-xl">
              <input
                type="checkbox"
                checked={saveToCoachLibrary}
                onChange={e => setSaveToCoachLibrary(e.target.checked)}
                className="rounded accent-[var(--amber)]"
              />
              <span className="text-[12px] font-bold text-[var(--label)]">
                ذخیره در بانک دستورهای مربی (جهت استفاده در برنامه‌های سایر شاگردان)
              </span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--sep)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-[12px] font-bold text-[var(--label-2)] hover:bg-[var(--surface-2)] cursor-pointer transition-colors"
            >
              انصراف
            </button>
            <button
              type="button"
              data-testid="save-custom-recipe-btn"
              onClick={handleSaveRecipe}
              disabled={!title.trim()}
              className="px-5 py-2.5 rounded-xl bg-[var(--amber)] text-[#20160a] text-[12.5px] font-black cursor-pointer shadow-md hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <Icon name="check" size={15} />
              <span>ذخیره و ثبت دستور پخت</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
