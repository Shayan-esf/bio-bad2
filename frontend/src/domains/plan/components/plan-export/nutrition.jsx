import Icon from '@shared/ui/Icon.jsx'
import { MEAL_LABELS, MEAL_TIME_HINTS } from './constants.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function renderNutrition({ densityStyles, includeHydration, normalizedWeeklyDays, nutrition, selectedDietDayKey, theme }) {
  return (
    <div className="space-y-4 pt-1">
      <div
        className="plan-export-section-heading print-break-inside-avoid"
        style={{ borderColor: theme.primaryColor, color: theme.primaryColor }}
      >
        <div className="flex items-center gap-2">
          <Icon name="apple" size={17} />
          <span>برنامه غذایی روزانه، اهداف درشت‌مغذی‌ها و جزئیات وعده‌ها</span>
        </div>
        <span className="text-[10.5px] opacity-80 font-semibold">
          ماکروشمار بیوپاد
        </span>
      </div>

      {/* Macro Summary Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center print-break-inside-avoid tabular-nums">
        <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50">
          <span className="text-[10px] text-slate-600 block">انرژی کل روزانه</span>
          <span className="font-black text-sm" style={{ color: theme.primaryColor }}>
            {toPersianDigits(nutrition?.targetCalories || normalizedWeeklyDays[0]?.targetKcal || 2200)} kcal
          </span>
        </div>
        <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50">
          <span className="text-[10px] text-slate-600 block">پروتئین خالص</span>
          <span className="font-black text-sm text-rose-700">
            {toPersianDigits(nutrition?.proteinGrams || normalizedWeeklyDays[0]?.proteinGrams || 150)} گرم
          </span>
        </div>
        <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50">
          <span className="text-[10px] text-slate-600 block">کربوهیدرات پیچیده</span>
          <span className="font-black text-sm text-amber-700">
            {toPersianDigits(nutrition?.carbsGrams || normalizedWeeklyDays[0]?.carbsGrams || 240)} گرم
          </span>
        </div>
        <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50">
          <span className="text-[10px] text-slate-600 block">چربی مفید</span>
          <span className="font-black text-sm text-blue-700">
            {toPersianDigits(nutrition?.fatsGrams || normalizedWeeklyDays[0]?.fatGrams || 60)} گرم
          </span>
        </div>
        <div className="col-span-2 sm:col-span-1 p-2.5 rounded-xl border border-slate-200 bg-slate-50">
          <span className="text-[10px] text-slate-600 block">آب هیدراتاسیون</span>
          <span className="font-black text-sm text-sky-700">
            {toPersianDigits(nutrition?.waterTargetLiters || 3)} لیتر
          </span>
        </div>
      </div>

      {/* Hydration Guidance Protocol */}
      {includeHydration && (
        <div className="p-3 rounded-xl border border-blue-200 bg-blue-50/50 text-[10.5px] text-blue-950 flex items-center justify-between flex-wrap gap-2 print-break-inside-avoid">
          <div className="flex items-center gap-1.5 font-extrabold">
            <Icon name="sparkles" size={13} className="text-blue-700" />
            <span>برنامه هیدراتاسیون و نوشیدن آب:</span>
          </div>
          <div className="flex items-center gap-3 text-[10.5px] text-slate-700 flex-wrap tabular-nums font-medium">
            <span>۵۰۰ میلی‌لیتر ناشتا صبح</span>
            <span>· ۱۰۰۰ میلی‌لیتر حین تمرین</span>
            <span>· ۵۰۰ میلی‌لیتر بعد تمرین</span>
            <span>· ۱۰۰۰ میلی‌لیتر تا پایان شب</span>
          </div>
        </div>
      )}

      {/* Detailed Meals Table for Displayed Days */}
      {normalizedWeeklyDays
        .filter(d => selectedDietDayKey === 'all' || String(d.dayIndex) === selectedDietDayKey)
        .map((d, dIdx) => {
          const mealEntries = Object.entries(d.meals || {}).filter(([, items]) => Array.isArray(items) && items.length > 0)
          return (
            <div
              key={d.dayIndex ?? dIdx}
              className="rounded-xl border border-slate-200 overflow-hidden plan-export-print-flow"
            >
              <div className="bg-emerald-50/80 px-3.5 py-2 font-bold flex items-center justify-between text-xs text-emerald-950 border-b border-emerald-200">
                <span className="flex items-center gap-2 font-black">
                  <Icon name="calendar" size={13} />
                  <span>{d.dayName}</span>
                  {d.isRestDay && (
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-900 text-[10px] font-bold">
                      روز استراحت
                    </span>
                  )}
                </span>
                <div className="flex items-center gap-3 text-[11px] text-emerald-900 tabular-nums">
                  <span>کالری: <strong>{toPersianDigits(d.targetKcal)} kcal</strong></span>
                  <span>پروتئین: <strong>{toPersianDigits(d.proteinGrams)}g</strong></span>
                </div>
              </div>

              {mealEntries.length > 0 ? (
                <div className="p-3 space-y-3 bg-white">
                  {mealEntries.map(([slotKey, items]) => (
                    <div key={slotKey} className="border border-slate-200 rounded-lg overflow-hidden plan-export-print-flow">
                      <div className="bg-slate-100 px-3 py-1.5 font-bold text-[11px] text-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-900">
                            {MEAL_LABELS[slotKey] || slotKey}
                          </span>
                          {MEAL_TIME_HINTS[slotKey] && (
                            <span className="text-[10px] text-slate-600 font-medium tabular-nums">
                              (زمان پیشنهادی: {MEAL_TIME_HINTS[slotKey]})
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-600 tabular-nums">
                          {toPersianDigits(items.length)} قلم غذا
                        </span>
                      </div>
                      <div className="overflow-x-auto print:overflow-visible">
                        <table className="w-full text-right border-collapse plan-export-table plan-export-meals">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[10px]">
                              <th className={`${densityStyles.tableCellPadding} font-bold`}>نام ماده غذایی</th>
                              <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>مقدار / واحد</th>
                              <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>کالری (kcal)</th>
                              <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>پروتئین (g)</th>
                              <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>کربوهیدرات (g)</th>
                              <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>چربی (g)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 tabular-nums">
                            {items.map((it, itIdx) => (
                              <tr key={itIdx} className="hover:bg-slate-50/70">
                                <td className={`${densityStyles.tableCellPadding} font-bold text-slate-900`}>{it.name}</td>
                                <td data-mobile-label="مقدار" className={`${densityStyles.tableCellPadding} text-center text-slate-700`}>
                                  {it.portion || (it.grams ? `${toPersianDigits(it.grams)} گرم` : '۱ سهم')}
                                </td>
                                <td data-mobile-label="کالری" className={`${densityStyles.tableCellPadding} text-center font-bold text-slate-900`}>
                                  {toPersianDigits(Math.round(it.calories || 0))}
                                </td>
                                <td data-mobile-label="پروتئین (گرم)" className={`${densityStyles.tableCellPadding} text-center font-semibold text-rose-700`}>
                                  {toPersianDigits(Math.round(it.protein || 0))}
                                </td>
                                <td data-mobile-label="کربوهیدرات (گرم)" className={`${densityStyles.tableCellPadding} text-center font-semibold text-amber-700`}>
                                  {toPersianDigits(Math.round(it.carbs || 0))}
                                </td>
                                <td data-mobile-label="چربی (گرم)" className={`${densityStyles.tableCellPadding} text-center font-semibold text-blue-700`}>
                                  {toPersianDigits(Math.round(it.fat || 0))}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 text-[11px] text-slate-600 italic bg-slate-50/40">
                  دستور تغذیه‌ای طبق ماکروهای تعیین‌شده رعایت گردد.
                </div>
              )}
            </div>
          )
        })}
    </div>
  )
}

export function renderSupplements({ densityStyles, effectiveSupplements, theme }) {
  return (
    <div className="space-y-3 pt-1 print-break-inside-avoid">
      <div
        className="plan-export-section-heading"
        style={{ borderColor: theme.primaryColor, color: theme.primaryColor }}
      >
        <div className="flex items-center gap-2">
          <Icon name="sparkles" size={17} />
          <span>پروتکل و نسخه مکمل‌های تخصصی ورزشی ({toPersianDigits(effectiveSupplements.length)} قلم)</span>
        </div>
        <span className="text-[10.5px] opacity-80 font-semibold">
          زمان‌بندی بیولوژیک جذب
        </span>
      </div>

      <div className="rounded-xl border border-slate-200 overflow-hidden plan-export-print-flow">
        <div className="overflow-x-auto print:overflow-visible">
          <table className="w-full text-right border-collapse plan-export-table plan-export-supplements">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-900 font-black text-[10.5px]">
                <th className={`${densityStyles.tableCellPadding} text-center w-8`}>#</th>
                <th className={`${densityStyles.tableCellPadding}`}>نام مکمل ورزشی / ویتامین</th>
                <th className={`${densityStyles.tableCellPadding} text-center`}>دوز مصرفی</th>
                <th className={`${densityStyles.tableCellPadding} text-center`}>زمان‌بندی دقیق مصرف</th>
                <th className={`${densityStyles.tableCellPadding}`}>دستورالعمل و نحوه مصرف</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {effectiveSupplements.map((sup, sIdx) => (
                <tr key={sIdx} className="hover:bg-slate-50">
                  <td className={`${densityStyles.tableCellPadding} text-center font-bold text-slate-500 tabular-nums`}>
                    {toPersianDigits(sIdx + 1)}
                  </td>
                  <td className={`${densityStyles.tableCellPadding} font-black text-slate-900`}>
                    <div>{sup.name}</div>
                    {sup.category && (
                      <span className="text-[10px] text-slate-500 font-medium">
                        دسته‌بندی: {sup.category}
                      </span>
                    )}
                  </td>
                  <td data-mobile-label="دوز" className={`${densityStyles.tableCellPadding} text-center font-bold tabular-nums`} style={{ color: theme.primaryColor }}>
                    {sup.dosage || sup.dose || 'استاندارد'}
                  </td>
                  <td data-mobile-label="زمان مصرف" className={`${densityStyles.tableCellPadding} text-center font-bold text-slate-800`}>
                    {sup.timing || 'همراه وعده غذایی'}
                  </td>
                  <td data-mobile-label="روش مصرف" className={`${densityStyles.tableCellPadding} text-[10.5px] text-slate-600`}>
                    {sup.method || 'همراه با یک لیوان آب خنک'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
