import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { api } from '@shared/api/api.js'
import { Icon } from '@shared/ui'
import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'

const BUILDER_CATEGORIES = [
  { id: 'fitness', label: 'فیتنس' },
  { id: 'stew', label: 'خورشت' },
  { id: 'rice', label: 'پلو و چلو' },
  { id: 'grill', label: 'کباب و گریل' },
  { id: 'kuku_kotlet', label: 'کوکو و کتلت' },
  { id: 'soup_stew', label: 'آش و خوراک' },
  { id: 'salad', label: 'سالاد' },
  { id: 'breakfast', label: 'صبحانه' },
  { id: 'snack_shake', label: 'میان‌وعده و اسموتی' },
]

export default function RecipeBuilderSheet({ onClose, onCreated }) {
  const [titleFa, setTitleFa] = useState('')
  const [category, setCategory] = useState('fitness')
  const [servings, setServings] = useState('1')
  const [ingredients, setIngredients] = useState([])
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [preview, setPreview] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setSearchResults([])
      return
    }
    const timer = setTimeout(() => {
      api(`/api/calorie/foods?q=${encodeURIComponent(q)}&limit=10`)
        .then(res => setSearchResults(res.foods || []))
        .catch(() => setSearchResults([]))
    }, 220)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    if (ingredients.length === 0) {
      setPreview(null)
      return
    }
    const timer = setTimeout(() => {
      api('/api/recipes/preview', {
        method: 'POST',
        body: JSON.stringify({
          titleFa: titleFa || 'پیش‌نمایش',
          servings: Number(servings) || 1,
          ingredients: ingredients.map(i => ({ foodId: i.foodId, grams: Number(i.grams) || 0, labelFa: i.nameFa })),
        }),
      })
        .then(res => setPreview(res.preview || null))
        .catch(() => {})
    }, 250)
    return () => clearTimeout(timer)
  }, [ingredients, servings, titleFa])

  const addIngredient = food => {
    setIngredients(prev => [
      ...prev,
      { foodId: food.id, nameFa: food.nameFa, grams: 100 },
    ])
    setQuery('')
    setSearchResults([])
  }

  const handleSave = async () => {
    setError(null)
    if (titleFa.trim().length < 2) {
      setError('لطفاً عنوان دستور پخت را وارد کنید.')
      return
    }
    if (ingredients.length === 0) {
      setError('حداقل یک مادهٔ اولیه اضافه کنید.')
      return
    }
    setSaving(true)
    try {
      const res = await api('/api/recipes', {
        method: 'POST',
        body: JSON.stringify({
          titleFa: titleFa.trim(),
          category,
          servings: Number(servings) || 1,
          ingredients: ingredients.map(i => ({ foodId: i.foodId, grams: Number(i.grams) || 1, labelFa: i.nameFa })),
        }),
      })
      onCreated?.(res.recipe)
      onClose?.()
    } catch (err) {
      setError(err.message || 'خطا در ذخیرهٔ دستور پخت (احتمالاً نیاز به ورود به حساب دارید)')
    } finally {
      setSaving(false)
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm select-none sm:p-4"
      style={{ direction: 'rtl' }}
      onClick={e => { if (e.target === e.currentTarget) onClose?.() }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="ساخت دستور پخت شخصی"
        className="card flex max-h-[calc(100dvh-24px)] w-full max-w-lg flex-col overflow-hidden rounded-3xl !p-0 bg-[var(--surface)] border border-white/40 dark:border-white/10 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-black/[0.06] dark:border-white/[0.08] px-4 py-3.5">
          <h2 className="m-0 text-[15px] font-black text-[var(--label)]">ساخت دستور پخت من</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--label-2)]"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 space-y-4">
          {error && (
            <div className="rounded-2xl bg-rose-500/10 p-3 text-xs font-bold text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">عنوان غذا</label>
              <input
                type="text"
                value={titleFa}
                onChange={e => setTitleFa(e.target.value)}
                placeholder="مثلاً: اوتمیل پروتئینی من"
                className="h-10 w-full rounded-xl border border-black/10 bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)] dark:border-white/10"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">تعداد پرس</label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={servings}
                onChange={e => setServings(e.target.value)}
                className="h-10 w-full rounded-xl border border-black/10 bg-[var(--surface-2)] px-3 text-center font-mono text-xs font-black text-[var(--label)] dark:border-white/10"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BUILDER_CATEGORIES.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`cursor-pointer rounded-xl px-2.5 py-1.5 text-[11px] font-bold ${
                  category === c.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Ingredient Search */}
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">افزودن مادهٔ اولیه از دیتابیس</label>
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="جست‌وجو (مثلاً سینه مرغ، جو دوسر، موز...)"
              className="h-10 w-full rounded-xl border border-black/10 bg-[var(--surface-2)] px-3 text-xs font-semibold text-[var(--label)] dark:border-white/10"
            />
            {searchResults.length > 0 && (
              <div className="mt-1.5 max-h-40 overflow-y-auto rounded-xl border border-black/10 bg-[var(--surface)] shadow-md dark:border-white/10">
                {searchResults.map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => addIngredient(f)}
                    className="flex w-full cursor-pointer items-center justify-between border-b border-black/[0.04] px-3 py-2 text-right text-xs hover:bg-emerald-500/10 last:border-none"
                  >
                    <span className="font-bold text-[var(--label)]">{f.nameFa}</span>
                    <span className="font-mono text-[10.5px] text-[var(--label-2)]">{toFaNum(f.kcalPer100g)} کالری</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Added Ingredients */}
          {ingredients.length > 0 && (
            <div className="space-y-1.5">
              {ingredients.map((ing, idx) => (
                <div key={`${ing.foodId}_${idx}`} className="flex items-center gap-2 rounded-xl bg-[var(--surface-2)] px-3 py-2">
                  <span className="flex-1 truncate text-xs font-bold text-[var(--label)]">{ing.nameFa}</span>
                  <input
                    type="number"
                    min="1"
                    value={ing.grams}
                    onChange={e => {
                      const val = e.target.value
                      setIngredients(prev => prev.map((it, i) => (i === idx ? { ...it, grams: val } : it)))
                    }}
                    className="h-8 w-16 rounded-lg border border-black/10 bg-[var(--surface)] text-center font-mono text-xs font-black text-[var(--label)]"
                  />
                  <span className="text-[10px] font-bold text-[var(--label-3)]">گرم</span>
                  <button
                    type="button"
                    onClick={() => setIngredients(prev => prev.filter((_, i) => i !== idx))}
                    className="cursor-pointer text-rose-500"
                    aria-label="حذف"
                  >
                    <Icon name="x" size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Live Nutrition Preview */}
          {preview && (
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
              <div className="flex items-center justify-between text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                <span>ارزش غذایی هر پرس (زنده)</span>
                <span>
                  پوشش ریزمغذی: {toFaNum(preview.micronutrientCoverage.coveredIngredients)}/{toFaNum(preview.micronutrientCoverage.totalIngredients)}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-4 gap-2 text-center font-mono text-xs font-black text-[var(--label)]">
                <div>{toFaNum(preview.nutrition.perServing.kcal)} <span className="block font-sans text-[9.5px] font-bold text-[var(--label-2)]">کالری</span></div>
                <div>{toFaNum(preview.nutrition.perServing.protein)}گ <span className="block font-sans text-[9.5px] font-bold text-[var(--label-2)]">پروتئین</span></div>
                <div>{toFaNum(preview.nutrition.perServing.carbs)}گ <span className="block font-sans text-[9.5px] font-bold text-[var(--label-2)]">کربو</span></div>
                <div>{toFaNum(preview.nutrition.perServing.fat)}گ <span className="block font-sans text-[9.5px] font-bold text-[var(--label-2)]">چربی</span></div>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-black/[0.06] dark:border-white/[0.08] p-3.5">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="flex h-11 w-full cursor-pointer items-center justify-center rounded-2xl bg-emerald-600 text-xs font-black text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {saving ? 'در حال ذخیره...' : 'ذخیره دستور پخت'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
