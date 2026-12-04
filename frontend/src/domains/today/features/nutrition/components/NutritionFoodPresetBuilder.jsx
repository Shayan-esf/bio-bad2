import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { FREQUENT_FITNESS_FOODS } from '../../../../nutrition/lib/diet/diet-combos.js'

export default function NutritionFoodPresetBuilder({
  presets, foodsList, isLoadingFoods, foodQuery, setFoodQuery, foodCategory,
  onChooseFood, onOpenManual, onDeletePreset, onResetPresets,
  todayEntries = [], onEditFood, onDeleteFood,
}) {
  return (
    <section className="card space-y-3 rounded-2xl p-4 sm:p-5" dir="rtl" aria-labelledby="nutrition-food-bank-title">
      <header className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="apple" tone="blue" size="md" />
          <div className="min-w-0">
            <h3 id="nutrition-food-bank-title" className="m-0 text-[15px] font-black">بانک غذا</h3>
            <p className="m-0 mt-0.5 text-xs text-[var(--label-2)]">جست‌وجوی غذا</p>
          </div>
        </div>
        <button type="button" aria-haspopup="dialog" onClick={onOpenManual}
          className="min-h-11 shrink-0 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label-2)] hover:bg-[var(--surface)]">
          ثبت دستی
        </button>
      </header>

      <div className="relative">
          <Icon name="search" size={15} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-2)]" />
          <input type="search" value={foodQuery} onChange={event => setFoodQuery(event.target.value)} aria-label="جست‌وجوی غذا"
            placeholder="نام غذا را جست‌وجو کنید"
            className="min-h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] pe-2 ps-9 text-sm focus:border-blue-500" />
      </div>

      <div className="max-h-64 overflow-y-auto rounded-xl border border-[var(--sep)]" aria-live="polite" aria-busy={isLoadingFoods}>
        {isLoadingFoods ? (
          <p className="m-0 px-3 py-5 text-center text-xs text-[var(--label-2)]">در حال جست‌وجو…</p>
        ) : foodsList.length === 0 ? (
          <div className="px-3 py-4 text-center text-xs">
            <p className="m-0 text-[var(--label-2)]">غذایی با این جست‌وجو پیدا نشد.</p>
            <button type="button" aria-haspopup="dialog" onClick={onOpenManual}
              className="min-h-11 px-2 font-bold text-blue-700 dark:text-blue-300">انتخاب مقدار دلخواه و افزودن</button>
          </div>
        ) : (
          <ul className="m-0 list-none space-y-2 p-2">
            {foodsList.map(food => {
              const name = food.nameFa || food.nameEn || food.name
              return (
                <li key={food.id || name} className="space-y-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3">
                  <div className="flex items-center gap-2">
                    <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-lg">
                      {food.icon || '🍽️'}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="m-0 break-words text-sm font-bold">{name}</p>
                      {food.categoryFa && <p className="m-0 text-xs text-[var(--label-2)]">{food.categoryFa}</p>}
                    </div>
                    <button type="button" onClick={() => onChooseFood(food, 'intake')} aria-haspopup="dialog"
                      aria-label={`انتخاب مقدار ${name}`}
                      className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 dark:text-blue-300">
                      <Icon name="plus" size={18} />
                    </button>
                  </div>
                  <dl className="m-0 grid grid-cols-2 gap-1.5 min-[420px]:grid-cols-4">
                    {[
                      ['کالری', food.kcalPer100g, ''],
                      ['پروتئین', food.proteinPer100g, ' گرم'],
                      ['کربوهیدرات', food.carbsPer100g, ' گرم'],
                      ['چربی', food.fatPer100g, ' گرم'],
                    ].map(([label, value, unit]) => (
                      <div key={label} className="rounded-lg bg-[var(--surface)] px-1 py-1.5 text-center text-xs">
                        <dt className="text-[var(--label-2)]">{label} / ۱۰۰ گرم</dt>
                        <dd className="m-0 font-bold text-[var(--label)]">{value == null ? '—' : toPersianDigits(value)}{value == null ? '' : unit}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {!foodQuery.trim() && <details className="group border-b border-[var(--sep)]">
        <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 text-xs font-bold text-[var(--label-2)]">
          پیشنهادهای پرمصرف
          <Icon name="chevronDown" size={15} className="group-open:rotate-180" />
        </summary>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {FREQUENT_FITNESS_FOODS.slice(0, 8).map(food => <button key={food.id} type="button" aria-haspopup="dialog"
            onClick={() => onChooseFood(food)}
            className="min-h-11 rounded-xl bg-[var(--surface-2)] px-2.5 text-xs font-bold hover:bg-blue-500/10">
            {food.nameFa}
          </button>)}
        </div>
      </details>}

      <details className="group">
        <summary id="nutrition-presets-heading" className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-bold">
          غذاهای ثبت سریع
          <span className="me-auto text-xs font-medium text-[var(--label-2)]">{toPersianDigits(presets.length)} مورد</span>
          <Icon name="chevronDown" size={15} className="group-open:rotate-180" />
        </summary>
        <p className="m-0 pb-2 text-xs text-[var(--label-2)]">برای یافتن غذا و ساخت میان‌بر، نامش را جست‌وجو کنید.</p>
        <div className="flex items-center gap-2 pb-2">
          <div className="relative min-w-0 flex-1">
            <Icon name="search" size={14} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-2)]" />
            <input type="search" value={foodQuery} onChange={event => setFoodQuery(event.target.value)} aria-label="جست‌وجو برای ثبت سریع"
              placeholder="جست‌وجوی غذا برای ثبت سریع"
              className="min-h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] pe-2 ps-9 text-xs focus:border-blue-500" />
          </div>
          <button type="button" aria-haspopup="dialog" onClick={onOpenManual}
            className="min-h-11 shrink-0 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label-2)] hover:bg-[var(--surface)]">
            ثبت دستی
          </button>
        </div>
        <div className="max-h-56 overflow-y-auto rounded-xl border border-[var(--sep)]" aria-live="polite">
          {isLoadingFoods ? (
            <p className="m-0 px-3 py-4 text-center text-xs text-[var(--label-2)]">در حال جست‌وجو…</p>
          ) : !foodQuery.trim() ? (
            <p className="m-0 px-3 py-4 text-center text-xs text-[var(--label-2)]">برای پیدا کردن غذا، نام آن را بالا جست‌وجو کنید.</p>
          ) : foodsList.length === 0 ? (
            <div className="px-3 py-3 text-center text-xs">
              <p className="m-0 text-[var(--label-2)]">غذایی با این نام پیدا نشد.</p>
              <button type="button" aria-haspopup="dialog" onClick={onOpenManual}
                className="min-h-11 px-2 font-bold text-blue-700 dark:text-blue-300">تعریف دستی غذا</button>
            </div>
          ) : <ul className="m-0 list-none divide-y divide-[var(--sep)] p-0">
            {foodsList.map(food => {
              const name = food.nameFa || food.nameEn || food.name
              return <li key={food.id || name} className="flex min-h-12 items-center gap-2 px-2.5 py-1">
                <span className="min-w-0 flex-1 text-xs font-semibold">{name}</span>
                <button type="button" aria-haspopup="dialog" aria-label={`انتخاب مقدار ${name}`}
                  onClick={() => onChooseFood(food, 'intake')}
                  className="grid size-10 shrink-0 place-items-center rounded-lg bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 dark:text-blue-300">
                  <Icon name="plus" size={16} />
                </button>
              </li>
            })}
          </ul>}
        </div>
        {presets.length === 0 && <p className="m-0 py-2 text-xs text-[var(--label-2)]">هنوز غذایی برای ثبت سریع ذخیره نشده است.</p>}
        <ul className="m-0 list-none divide-y divide-[var(--sep)] p-0">
          {presets.map(preset => (
            <li key={preset.id} className="flex items-center justify-between gap-2 py-1">
              <div className="min-w-0">
                <p className="m-0 break-words text-xs font-bold">{preset.title}</p>
                <p className="m-0 text-xs text-[var(--label-2)]">
                  {[
                    preset.proteinGrams > 0 && `${toPersianDigits(preset.proteinGrams)} گرم پروتئین`,
                    preset.creatineGrams > 0 && `${toPersianDigits(preset.creatineGrams)} گرم کراتین`,
                    preset.kcal > 0 && `${toPersianDigits(preset.kcal)} کیلوکالری`,
                  ].filter(Boolean).join(' · ')}
                </p>
              </div>
              <button type="button" onClick={() => onDeletePreset(preset.id)} aria-label={`حذف ${preset.title}`}
                className="grid size-11 shrink-0 place-items-center rounded-lg text-[var(--label-2)] hover:bg-red-500/10 hover:text-red-600">
                <Icon name="trash" size={16} />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={onResetPresets}
          className="min-h-11 text-xs text-[var(--label-2)] hover:text-blue-600">بازنشانی به پیش‌فرض</button>
      </details>

      <details className="group">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-bold">
          مصرف امروز
          <span className="me-auto text-xs font-medium text-[var(--label-2)]">{toPersianDigits(todayEntries.length)} مورد</span>
          <Icon name="chevronDown" size={15} className="group-open:rotate-180" />
        </summary>
        {todayEntries.length === 0 ? (
          <p className="m-0 py-2 text-xs text-[var(--label-2)]">هنوز غذایی از بانک ثبت نشده است.</p>
        ) : <ul className="m-0 list-none divide-y divide-[var(--sep)] p-0">
          {todayEntries.map(entry => (
            <li key={entry.id} className="flex items-center gap-2 py-2">
              <div className="min-w-0 flex-1">
                <p className="m-0 break-words text-xs font-bold">{entry.nameFa || entry.title}</p>
                <p className="m-0 text-xs text-[var(--label-2)]">
                  {toPersianDigits(entry.amount)} {entry.unit} · {toPersianDigits(entry.proteinGrams || 0)} گرم پروتئین
                </p>
              </div>
              {entry.foodId && <>
                <button type="button" aria-label={`ویرایش ${entry.nameFa || entry.title}`} onClick={() => onEditFood(entry)}
                  className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--surface-2)] text-[var(--label-2)] hover:text-blue-700">
                  <Icon name="pencil" size={15} />
                </button>
                <button type="button" aria-label={`حذف ${entry.nameFa || entry.title}`} onClick={() => onDeleteFood(entry.id)}
                  className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-red-500/10 hover:text-red-600">
                  <Icon name="trash" size={15} />
                </button>
              </>}
              {!entry.foodId && <button type="button" aria-label={`حذف ${entry.nameFa || entry.title}`}
                onClick={() => onDeleteFood(entry.id)}
                className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-red-500/10 hover:text-red-600">
                <Icon name="trash" size={15} />
              </button>}
            </li>
          ))}
        </ul>}
      </details>
    </section>
  )
}
