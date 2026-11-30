import { useEffect, useState } from 'react'
import { fetchFoods } from '@domains/nutrition/lib/calorie/calorie-api.js'
import { computeFoodNutrients } from '@domains/nutrition/features/calories/calorie-model.js'
import { toAsciiDigits, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

const PAGE_SIZE = 8
const MAX_RESULTS = 250

export default function NutritionQuickAdd({ isFa, presets, onAdd }) {
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [response, setResponse] = useState(null)
  const [food, setFood] = useState(null)
  const [amount, setAmount] = useState('100')
  const keyword = query.trim()
  const matching = keyword && response?.keyword === keyword ? response : null
  const loading = Boolean(keyword && (!matching || matching.limit !== limit))
  const number = value => isFa ? toPersianDigits(value) : value
  const foodName = item => (isFa ? item.nameFa || item.nameEn : item.nameEn || item.nameFa)
  const grams = Number(toAsciiDigits(amount).replace('٫', '.').trim())
  const validAmount = Number.isFinite(grams) && grams >= 1 && grams <= 10000
  const nutrients = food && validAmount ? computeFoodNutrients(food, grams, 'grams') : null

  useEffect(() => {
    if (!keyword) return
    let active = true
    const timer = setTimeout(async () => {
      try {
        const result = await fetchFoods({ q: keyword, limit })
        if (active) setResponse({ ...result, keyword, limit })
      } catch {
        if (active) setResponse({ foods: [], total: 0, keyword, limit, error: true })
      }
    }, 180)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [keyword, limit])

  const changeQuery = value => {
    if (value.trim() !== keyword) setResponse(null)
    setQuery(value)
    setLimit(PAGE_SIZE)
    setFood(null)
  }

  const addFood = () => {
    if (!food || !nutrients) return
    const unit = isFa ? 'گرم' : 'g'
    onAdd({
      foodId: food.id,
      title: `${foodName(food)} (${number(grams)} ${unit})`,
      type: 'protein',
      amount: grams,
      unit,
      proteinGrams: nutrients.protein,
    })
    changeQuery('')
  }

  return (
    <section className="card mb-4 rounded-3xl bg-linear-to-bl! from-emerald-500/15 via-[var(--surface)] to-[var(--surface)] p-4" aria-label={isFa ? 'افزودن سریع' : 'Quick add'}>
      <div className="mb-3 flex items-center gap-2.5">
        <CardIcon name="plus" tone="mint" size="md" />
        <div>
          <h2 className="m-0 text-sm font-extrabold text-[var(--label)]">{isFa ? 'افزودن سریع' : 'Quick add'}</h2>
          <p className="m-0 mt-0.5 text-xs text-[var(--label-2)]">
            {isFa ? 'متصل به دیتاست غذای ایرانی' : 'Connected to the Iranian food database'}
          </p>
        </div>
      </div>
      <div className="flex min-h-12 items-center gap-2 rounded-xl bg-[var(--surface-2)] px-3 text-[var(--label-2)] has-[input:focus]:ring-2 has-[input:focus]:ring-emerald-600">
        <Icon name="search" size={17} />
        <input
          type="search"
          value={query}
          onChange={event => changeQuery(event.target.value)}
          aria-label={isFa ? 'جست‌وجو در بانک غذا' : 'Search food database'}
          placeholder={isFa ? 'جست‌وجو در بانک غذا' : 'Search food database'}
          className="min-w-0 flex-1 self-stretch bg-transparent text-sm text-[var(--label)] outline-none focus-visible:outline-none! [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button type="button" className="min-h-11 shrink-0 text-xs font-bold" onClick={() => changeQuery('')}>
            {isFa ? 'پاک کردن' : 'Clear'}
          </button>
        )}
      </div>

      {food ? (
        <div className="mt-3 space-y-3 rounded-xl bg-[var(--surface-2)] p-3">
          <div className="flex items-center justify-between gap-2">
            <strong className="text-sm">{foodName(food)}</strong>
            <button type="button" className="min-h-11 shrink-0 text-xs font-bold" onClick={() => setFood(null)}>
              {isFa ? 'تغییر غذا' : 'Change food'}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="flex min-w-28 flex-1 items-center gap-2 rounded-lg bg-[var(--surface)] px-3 text-xs">
              <span>{isFa ? 'مقدار (گرم)' : 'Amount (g)'}</span>
              <input
                type="text"
                inputMode="decimal"
                dir="ltr"
                value={amount}
                onChange={event => setAmount(event.target.value)}
                className="min-h-11 w-16 min-w-0 flex-1 bg-transparent text-end text-sm font-bold"
              />
            </label>
            <button
              type="button"
              disabled={!nutrients}
              onClick={addFood}
              className="min-h-11 rounded-lg bg-[var(--primary-action)] px-4 text-xs font-extrabold text-[var(--on-primary)] disabled:opacity-50"
            >
              {isFa ? 'ثبت غذا' : 'Log food'}
            </button>
          </div>
          <p aria-live="polite" className="m-0 text-xs text-[var(--label-2)]">
            {nutrients
              ? (isFa ? `${number(nutrients.protein)} گرم پروتئین` : `${nutrients.protein} g protein`)
              : (isFa ? 'مقدار باید بین ۱ تا ۱۰٬۰۰۰ گرم باشد.' : 'Enter an amount between 1 and 10,000 g.')}
          </p>
        </div>
      ) : keyword ? (
        <div className="mt-2" aria-busy={loading}>
          {matching?.foods.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => { setFood(item); setAmount('100') }}
              className="flex min-h-12 w-full items-center justify-between gap-2 border-b border-[var(--sep)] px-1 py-2 text-start hover:bg-[var(--surface-2)]"
            >
              <span className="min-w-0 text-sm font-semibold">{foodName(item)}</span>
              <Icon name="plus" size={16} className="shrink-0 text-emerald-700 dark:text-emerald-400" />
            </button>
          ))}
          {(loading || !matching?.foods.length) && (
            <p role="status" className="m-0 p-2 text-xs text-[var(--label-2)]">
              {loading ? (isFa ? 'در حال جست‌وجو…' : 'Searching…')
                : matching?.error ? (isFa ? 'جست‌وجو انجام نشد. دوباره امتحان کنید.' : 'Search failed. Try again.')
                  : (isFa ? 'غذایی با این نام پیدا نشد.' : 'No matching foods found.')}
            </p>
          )}
          {!loading && matching && limit < MAX_RESULTS && matching.foods.length < matching.total && (
            <button type="button" className="min-h-11 px-2 text-xs font-bold" onClick={() => setLimit(size => Math.min(size + PAGE_SIZE, MAX_RESULTS))}>
              {isFa ? 'نتایج بیشتر' : 'More results'}
            </button>
          )}
        </div>
      ) : (
        <>
          <h3 className="mb-2 mt-4 text-xs font-bold text-[var(--label-2)]">{isFa ? 'میانبرهای ثبت' : 'Log shortcuts'}</h3>
          <div className="grid grid-cols-2 gap-2">
            {presets.map(({ id, ...preset }) => (
              <button
                key={id}
                type="button"
                onClick={() => onAdd({ ...preset, presetId: id })}
                className="flex min-h-20 min-w-0 flex-col items-start gap-1.5 rounded-xl bg-[var(--surface-2)] p-2.5 text-start transition-colors hover:bg-emerald-500/10 active:bg-emerald-500/20"
              >
                <span className="flex w-full items-center justify-between">
                  <CardIcon name={preset.icon || 'apple'} tone="mint" size="sm" />
                  <Icon name="plus" size={15} className="text-emerald-700 dark:text-emerald-400" />
                </span>
                <strong className="text-xs leading-relaxed">{preset.title}</strong>
                <span className="flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-[var(--label-2)]">
                  {preset.proteinGrams > 0 && <span>{number(preset.proteinGrams)} {isFa ? 'گرم پروتئین' : 'g protein'}</span>}
                  {preset.creatineGrams > 0 && <span>{number(preset.creatineGrams)} {isFa ? 'گرم کراتین' : 'g creatine'}</span>}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
