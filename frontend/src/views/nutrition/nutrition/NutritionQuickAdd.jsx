import { t } from '@shared/lib/i18n/i18n.js'
import { useEffect, useState } from 'react'
import { fetchFoods } from '@domains/nutrition/lib/calorie/calorie-api.js'
import { computeFoodNutrients } from '@domains/nutrition/features/calories/calorie-model.js'
import { toAsciiDigits, toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CardHeader, CardIcon } from '@shared/ui'
import Icon, { ICON_NAMES } from '@shared/ui/Icon.jsx'
import { useLogFeedback } from '@shared/hooks/useLogFeedback.js'

const PAGE_SIZE = 8
const MAX_RESULTS = 250
const VALID_ICONS = new Set(ICON_NAMES)

const CATEGORY_ICON_MAP = {
  fitness_protein: 'dumbbell',
  dairy_breakfast: 'cup',
  fruits_salads: 'leaf',
  bread_grains: 'cookie',
  stews_rice: 'plate',
  traditional: 'plate',
  fast_food: 'flame',
  drinks: 'coffee',
  beverages: 'coffee',
  snacks: 'cookie',
  sweets: 'cookie',
  supplements: 'supplementBottle',
}

function resolvePresetIcon(preset) {
  if (preset.icon && VALID_ICONS.has(preset.icon)) return preset.icon
  const category = preset.category || preset.foodSnapshot?.category
  if (category && CATEGORY_ICON_MAP[category]) return CATEGORY_ICON_MAP[category]
  const categoryFa = preset.categoryFa || preset.foodSnapshot?.categoryFa || ''
  if (/پروتئین|گوشت|مرغ|ماهی/.test(categoryFa)) return 'dumbbell'
  if (/لبنیات|صبحانه|شیر|ماست/.test(categoryFa)) return 'cup'
  if (/میوه|سالاد|سبزی/.test(categoryFa)) return 'leaf'
  if (/نوشیدنی|قهوه|چای|آب/.test(categoryFa)) return 'coffee'
  if (/نان|غلات|شیرینی|تنقلات|آجیل/.test(categoryFa)) return 'cookie'
  if (/فست|پیتزا|ساندویچ|برگر/.test(categoryFa)) return 'flame'
  if (/خورش|پلو|آش|سنتی|غذا/.test(categoryFa)) return 'plate'
  if (/مکمل|ویتامین|کراتین/.test(categoryFa)) return 'supplementBottle'
  if (preset.type === 'creatine' || (preset.creatineGrams > 0 && !(preset.proteinGrams > 0))) return 'bolt'
  if (preset.type === 'protein' || preset.proteinGrams >= 15) return 'dumbbell'
  return 'apple'
}

export default function NutritionQuickAdd({ isFa, presets, onAdd }) {
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [response, setResponse] = useState(null)
  const [food, setFood] = useState(null)
  const [amount, setAmount] = useState('100')
  const [loggedBanner, setLoggedBanner] = useState(null)
  const feedback = useLogFeedback(1100)
  const bannerFeedback = useLogFeedback(1800)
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
    const unit = t("g")
    const title = `${foodName(food)} (${number(grams)} ${unit})`
    onAdd({
      foodId: food.id,
      title,
      type: 'protein',
      amount: grams,
      unit,
      proteinGrams: nutrients.protein,
    })
    setLoggedBanner(title)
    bannerFeedback.trigger('food')
    changeQuery('')
  }

  return (
    <section className="card blue mb-4 rounded-2xl p-4" data-tone="blue" aria-label={t("Quick add")}>
      <CardHeader
        title={t("Quick add")}
        icon="foodQuickAdd"
        style={{ '--card-header-glyph-size': '34px' }}
        tone="blue"
        showOpen={false}
      />
      <div className="flex min-h-12 items-center gap-2 rounded-xl bg-[var(--surface-2)] px-3 text-[var(--label-2)] has-[input:focus]:ring-2 has-[input:focus]:ring-blue-600">
        <Icon name="search" size={17} />
        <input
          type="search"
          value={query}
          onChange={event => changeQuery(event.target.value)}
          aria-label={t("Search food database")}
          placeholder={t("Search food database")}
          className="min-w-0 flex-1 self-stretch bg-transparent text-sm text-[var(--label)] outline-none focus-visible:outline-none! [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button type="button" className="min-h-11 shrink-0 text-xs font-bold" onClick={() => changeQuery('')}>
            {t("Clear")}
          </button>
        )}
      </div>

      {bannerFeedback.isActive('food') && loggedBanner && (
        <div
          key={bannerFeedback.pulseCount}
          role="status"
          className="mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-extrabold text-emerald-800 shadow-xs transition-all duration-200 dark:text-emerald-200"
        >
          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-emerald-600 text-white shadow-xs">
            <Icon name="check" size={12} />
          </span>
          <span className="min-w-0 truncate">
            {isFa ? `${loggedBanner} ثبت شد` : `${loggedBanner} logged`}
          </span>
        </div>
      )}

      {food ? (
        <div className="mt-3 space-y-3 rounded-xl bg-[var(--surface-2)] p-3">
          <div className="flex items-center justify-between gap-2">
            <strong className="text-sm">{foodName(food)}</strong>
            <button type="button" className="min-h-11 shrink-0 text-xs font-bold" onClick={() => setFood(null)}>
              {t("Change food")}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="flex min-w-28 flex-1 items-center gap-2 rounded-lg bg-[var(--surface)] px-3 text-xs">
              <span>{t("Amount (g)")}</span>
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
              className="min-h-11 rounded-lg bg-blue-700 px-4 text-xs font-extrabold text-white transition-transform active:scale-[0.97] disabled:opacity-50"
            >
              {t("Log food")}
            </button>
          </div>
          <p aria-live="polite" className="m-0 text-xs text-[var(--label-2)]">
            {nutrients
              ? (isFa ? `${number(nutrients.protein)} گرم پروتئین` : `${nutrients.protein} g protein`)
              : (t("Enter an amount between 1 and 10,000 g."))}
          </p>
        </div>
      ) : keyword ? (
        <div className="mt-3" aria-busy={loading}>
          {matching?.foods.length > 0 && (
            <div className="max-h-64 overflow-y-auto">
              <ul className="m-0 list-none space-y-2 p-0">
                {matching.foods.map(item => {
                  const name = foodName(item) || item.name
                  const category = isFa ? item.categoryFa : (item.categoryEn || item.categoryFa)
                  const unitGram = t(" g")
                  const per100Label = t("100g")
                  return (
                    <li key={item.id || name} className="space-y-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3">
                      <div className="flex items-center gap-2">
                        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-lg">
                          {item.icon || '🍽️'}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="m-0 break-words text-sm font-bold">{name}</p>
                          {category && <p className="m-0 text-xs text-[var(--label-2)]">{category}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => { setFood(item); setAmount('100') }}
                          aria-label={isFa ? `انتخاب مقدار ${name}` : `Choose amount for ${name}`}
                          className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 dark:text-blue-300"
                        >
                          <Icon name="plus" size={18} />
                        </button>
                      </div>
                      <dl className="m-0 grid grid-cols-2 gap-1.5 min-[420px]:grid-cols-4">
                        {[
                          [t("Calories"), item.kcalPer100g, ''],
                          [t("Protein"), item.proteinPer100g, unitGram],
                          [t("Carbs"), item.carbsPer100g, unitGram],
                          [t("Fat"), item.fatPer100g, unitGram],
                        ].map(([label, value, unit]) => (
                          <div key={label} className="rounded-lg bg-[var(--surface)] px-1 py-1.5 text-center text-xs">
                            <dt className="text-[var(--label-2)]">{label} / {per100Label}</dt>
                            <dd className="m-0 font-bold text-[var(--label)]">{value == null ? '—' : number(value)}{value == null ? '' : unit}</dd>
                          </div>
                        ))}
                      </dl>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
          {(loading || !matching?.foods.length) && (
            <p role="status" className="m-0 p-2 text-xs text-[var(--label-2)]">
              {loading ? (t("Searching…"))
                : matching?.error ? (t("Search failed. Try again."))
                  : (t("No matching foods found."))}
            </p>
          )}
          {!loading && matching && limit < MAX_RESULTS && matching.foods.length < matching.total && (
            <button type="button" className="min-h-11 px-2 text-xs font-bold" onClick={() => setLimit(size => Math.min(size + PAGE_SIZE, MAX_RESULTS))}>
              {t("More results")}
            </button>
          )}
        </div>
      ) : (
        <>
          <h3 className="mb-2 mt-4 text-xs font-bold text-[var(--label-2)]">{t("Log shortcuts")}</h3>
          <div className="grid max-h-52 gap-1.5 overflow-y-auto overscroll-contain sm:max-h-none sm:grid-cols-2 sm:overflow-visible">
            {presets.map(({ id, ...preset }) => {
              const justLogged = feedback.isActive(id)
              return (
                <button
                  key={id}
                  type="button"
                  data-logged={justLogged ? 'true' : undefined}
                  onClick={() => {
                    onAdd({ ...preset, presetId: id })
                    feedback.trigger(id)
                  }}
                  className={`flex min-h-12 min-w-0 cursor-pointer items-center gap-2.5 rounded-xl border px-2.5 py-1.5 text-start transition-all duration-200 active:scale-[0.97] ${
                    justLogged
                      ? 'border-emerald-500 bg-emerald-500/15 ring-2 ring-emerald-500/25 shadow-xs'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] hover:border-blue-500/40 active:bg-blue-500/10'
                  }`}
                >
                  <CardIcon name={resolvePresetIcon(preset)} tone={justLogged ? 'mint' : 'neutral'} size="sm" />
                  <span className="min-w-0 flex-1">
                    <strong className={`block text-xs leading-relaxed transition-colors ${justLogged ? 'text-emerald-900 dark:text-emerald-100' : ''}`}>
                      {preset.title}
                    </strong>
                    <span className="flex flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-[var(--label-2)]">
                      {preset.proteinGrams > 0 && <span>{number(preset.proteinGrams)} {t("g protein")}</span>}
                      {preset.creatineGrams > 0 && <span>{number(preset.creatineGrams)} {t("g creatine")}</span>}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`grid size-6 shrink-0 place-items-center rounded-full transition-all duration-200 ${
                      justLogged
                        ? 'scale-110 bg-emerald-600 text-white shadow-xs'
                        : 'text-[var(--label-2)]'
                    }`}
                  >
                    <Icon name={justLogged ? 'check' : 'plus'} size={justLogged ? 13 : 15} />
                  </span>
                </button>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}
