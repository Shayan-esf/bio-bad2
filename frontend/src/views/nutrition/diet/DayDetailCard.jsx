import { WEEK_DAYS_FA } from '@domains/nutrition/lib/diet/diet-service.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export function DayDetailCard({
  activeDayRegimen, activeDayTotals, selectedDayIdx, currentDayIdx,
  isEditingCeiling, tempCeilingInput,
  onTempCeilingChange, onStartCeilingEdit, onCancelCeiling, onSaveCeiling,
  onEditDay, onSyncGoals, onLogMeals,
}) {
  const slots = [
    { key: 'breakfast', label: 'صبحانه', icon: 'cup', items: activeDayRegimen?.meals?.breakfast || [] },
    { key: 'lunch', label: 'ناهار', icon: 'utensils', items: activeDayRegimen?.meals?.lunch || [] },
    { key: 'dinner', label: 'شام', icon: 'moon', items: activeDayRegimen?.meals?.dinner || [] },
    { key: 'snack', label: 'میان‌وعده', icon: 'apple', items: activeDayRegimen?.meals?.snack || [] },
  ]

  // Adherence percentage of planned vs target
  const plannedKcal = activeDayTotals?.kcal || 0
  const targetKcal = activeDayRegimen?.targetKcal || 2000
  const adherencePct = targetKcal > 0 ? Math.min(100, Math.round((plannedKcal / targetKcal) * 100)) : 0

  return (
    <div className="card p-4 border border-black/5 dark:border-white/5 rounded-2xl bg-[var(--surface-1)] mb-4">
      {/* Day Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          <h3 className="text-base font-black text-[var(--label)] m-0">
            {WEEK_DAYS_FA[selectedDayIdx].name}
          </h3>
          {selectedDayIdx === currentDayIdx && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              امروز
            </span>
          )}
          <span
            className={`text-[10px] px-2 py-0.5 rounded-full font-bold inline-flex items-center gap-1 ${
              activeDayRegimen.isRestDay
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${activeDayRegimen.isRestDay ? 'bg-amber-500' : 'bg-emerald-500'}`} />
            {activeDayRegimen.isRestDay ? 'استراحت' : 'تمرینی'}
          </span>
        </div>

        <button
          type="button"
          onClick={onEditDay}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm shrink-0"
        >
          <Icon name="pencil" style={{ fontSize: 11 }} />
          <span>ویرایش روز</span>
        </button>
      </div>

      {/* Macro Targets 4-Box Grid with Calorie Ceiling Quick-Edit */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] mb-3 space-y-3 border border-black/5 dark:border-white/5">
        {/* Calorie Ceiling Row */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0 shadow-[0_0_6px_rgba(16,185,129,0.5)]" />
            <div className="min-w-0">
              <span className="text-xs font-black text-[var(--label)] block truncate">
                بودجه کالری هدف
              </span>
              <span className="text-[10px] text-[var(--label-3)] block truncate">
                همگام با سرور و کالری‌شمار
              </span>
            </div>
          </div>

          {!isEditingCeiling ? (
            <button
              type="button"
              onClick={onStartCeilingEdit}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold transition-all cursor-pointer border border-emerald-500/20 shrink-0 active:scale-95"
              title="تغییر سریع سقف کالری"
            >
              <span className="font-mono font-black text-sm">
                {toPersianDigits(activeDayRegimen.targetKcal || 2000)}
              </span>
              <span className="text-[10px] font-sans opacity-75">kcal</span>
              <Icon name="pencil" style={{ fontSize: 10 }} />
            </button>
          ) : (
            <div className="flex items-center gap-1.5 shrink-0">
              <input
                type="number"
                value={tempCeilingInput}
                onChange={e => onTempCeilingChange(e.target.value)}
                className="w-20 px-2 py-1 text-center font-mono font-black text-xs rounded-xl bg-[var(--surface-1)] border border-emerald-500 text-emerald-600 dark:text-emerald-400 focus:outline-none"
                autoFocus
              />
              <button
                type="button"
                onClick={() => onSaveCeiling(tempCeilingInput)}
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer shadow-xs active:scale-95"
                title="ذخیره"
              >
                <Icon name="check" style={{ fontSize: 11 }} />
              </button>
              <button
                type="button"
                onClick={onCancelCeiling}
                className="w-7 h-7 flex items-center justify-center rounded-lg bg-[var(--surface-3)] text-[var(--label-2)] hover:bg-[var(--surface-1)] cursor-pointer active:scale-95"
                title="انصراف"
              >
                <Icon name="xmark" style={{ fontSize: 11 }} />
              </button>
            </div>
          )}
        </div>

        {/* Quick presets for Calorie Ceiling */}
        <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-black/5 dark:border-white/5">
          <span className="text-[10px] text-[var(--label-3)] shrink-0 font-medium">سقف سریع:</span>
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
            {[1800, 2000, 2200, 2500, 2800].map(k => (
              <button
                key={k}
                type="button"
                onClick={() => onSaveCeiling(k)}
                className={`px-2 py-0.5 rounded-lg font-mono text-[10px] font-black transition-all cursor-pointer ${
                  activeDayRegimen.targetKcal === k
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-[var(--surface-1)] text-[var(--label-2)] hover:bg-[var(--surface-3)] hover:text-[var(--label)] border border-black/5 dark:border-white/5'
                }`}
              >
                {toPersianDigits(k)}
              </button>
            ))}
          </div>
        </div>

        {/* 3 Macro target boxes with tinted semantic badges */}
        <div className="grid grid-cols-3 gap-2 text-center pt-2.5 border-t border-black/5 dark:border-white/5">
          <div className="p-2 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5">
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block mb-0.5 font-bold">پروتئین</span>
            <span className="text-xs font-black text-[var(--label)] font-mono">
              {toPersianDigits(activeDayRegimen.proteinGrams || 0)}g
            </span>
          </div>
          <div className="p-2 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5">
            <span className="text-[10px] text-amber-600 dark:text-amber-400 block mb-0.5 font-bold">کربوهیدرات</span>
            <span className="text-xs font-black text-[var(--label)] font-mono">
              {toPersianDigits(activeDayRegimen.carbsGrams || 0)}g
            </span>
          </div>
          <div className="p-2 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5">
            <span className="text-[10px] text-blue-600 dark:text-blue-400 block mb-0.5 font-bold">چربی</span>
            <span className="text-xs font-black text-[var(--label)] font-mono">
              {toPersianDigits(activeDayRegimen.fatGrams || 0)}g
            </span>
          </div>
        </div>
      </div>

      {/* Planned vs Target Adherence Bar */}
      <div className="p-3 rounded-2xl bg-[var(--surface-2)] mb-3 border border-black/5 dark:border-white/5">
        <div className="flex items-center justify-between text-xs mb-1.5 flex-wrap gap-1">
          <span className="text-[11px] font-bold text-[var(--label-2)]">
            غذای ثبت‌شده: <span className="font-mono font-black text-[var(--label)]">{toPersianDigits(plannedKcal)}</span> / <span className="font-mono text-[var(--label-3)]">{toPersianDigits(targetKcal)} kcal</span>
          </span>
          <span className={`text-[11px] font-mono font-black ${
            adherencePct > 105 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
          }`}>
            {toPersianDigits(adherencePct)}٪ پوشش هدف
          </span>
        </div>

        {/* Visual Track */}
        <div className="h-2 w-full rounded-full bg-black/5 dark:bg-white/5 overflow-hidden flex flex-row-reverse">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              adherencePct > 105
                ? 'bg-amber-500'
                : 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
            }`}
            style={{ width: `${Math.min(100, adherencePct)}%` }}
          />
        </div>
      </div>

      {activeDayRegimen.coachNotes && (
        <div className="mb-3 text-xs p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 leading-relaxed flex items-start gap-1.5">
          <Icon name="sparkles" className="shrink-0 mt-0.5 text-amber-500" style={{ fontSize: 13 }} />
          <span><strong>نکته مربی:</strong> {activeDayRegimen.coachNotes}</span>
        </div>
      )}

      {/* Rich Meals Cards Stack */}
      <div className="space-y-3 mb-4">
        {slots.map(slot => {
          const slotKcal = slot.items.reduce((s, it) => s + (it.kcal || 0), 0)
          const slotProtein = slot.items.reduce((s, it) => s + (it.protein || 0), 0)

          return (
            <div
              key={slot.key}
              className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2.5"
            >
              {/* Slot Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[var(--surface-1)] text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs">
                    <Icon name={slot.icon} style={{ fontSize: 13 }} />
                  </span>
                  <span className="text-xs font-black text-[var(--label)]">{slot.label}</span>
                  <span className="text-[10px] text-[var(--label-3)] font-mono">
                    ({toPersianDigits(slot.items.length)} قلم)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-black text-emerald-600 dark:text-emerald-400">
                    {toPersianDigits(slotKcal)} kcal
                  </span>
                  <span className="text-[10px] text-[var(--label-2)] font-mono">
                    P: {toPersianDigits(slotProtein)}g
                  </span>
                </div>
              </div>

              {/* Items in this slot */}
              <div className="space-y-1.5">
                {slot.items.map(item => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {item.icon && <span className="text-base flex-none">{item.icon}</span>}
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[var(--label)] truncate">{item.name}</div>
                        <div className="text-[11px] text-[var(--label-3)] font-mono mt-0.5">
                          {item.amount} • {toPersianDigits(item.kcal)} kcal
                        </div>
                      </div>
                    </div>

                    {/* Nutrient Pills */}
                    <div className="flex items-center gap-1 shrink-0 font-mono text-[10px]">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold">
                        {toPersianDigits(item.protein)}g P
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400">
                        {toPersianDigits(item.carbs)}g C
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400">
                        {toPersianDigits(item.fat)}g F
                      </span>
                    </div>
                  </div>
                ))}

                {slot.items.length === 0 && (
                  <div className="text-center py-2.5 text-xs text-[var(--label-3)] bg-[var(--surface-1)] rounded-xl">
                    هنوز غذایی برای {slot.label} اضافه نشده است.
                  </div>
                )}
              </div>

              {/* Quick Add Button to Slot */}
              <button
                type="button"
                onClick={onEditDay}
                className="w-full py-1.5 rounded-xl border border-dashed border-black/15 dark:border-white/15 hover:border-emerald-500 text-[var(--label-2)] hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Icon name="plus" style={{ fontSize: 11 }} />
                <span>افزودن غذا به {slot.label}</span>
              </button>
            </div>
          )
        })}
      </div>

      {/* Actions for this day */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-black/5 dark:border-white/5">
        <button
          type="button"
          onClick={onSyncGoals}
          className="py-2.5 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
        >
          <Icon name="bolt" style={{ fontSize: 13 }} />
          <span>اعمال اهداف این روز در کالری‌شمار</span>
        </button>
        <button
          type="button"
          onClick={onLogMeals}
          className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-sm"
        >
          <Icon name="plus" style={{ fontSize: 13 }} />
          <span>ثبت وعده‌ها در دفترچه امروز</span>
        </button>
      </div>
    </div>
  )
}
