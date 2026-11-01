import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { MEAL_COMBOS_BY_SLOT } from '@domains/nutrition/lib/diet/diet-combos.js'

export default function NutritionPresetsTab({
  filteredDietPresets,
  handleOpenAssignModal,
  setPreviewDetailItem,
}) {
  return (
<div className="space-y-4">
  <div className="flex items-center justify-between">
    <h3 className="text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
      <Icon name="apple" size={16} className="text-emerald-500" />
      <span>بانک الگوهای رژیم ورزشی و تغذیه مربی (۷ روزه)</span>
    </h3>
    <span className="text-xs text-[var(--label-3)]">
      {toPersianDigits(filteredDietPresets.length)} رژیم تخصصی
    </span>
  </div>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {filteredDietPresets.map(preset => (
      <div
        key={preset.id}
        className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm hover:border-emerald-500/40 transition-all flex flex-col justify-between space-y-4"
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center text-xl shadow-md">
                {preset.icon || '🥗'}
              </div>
              <div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  {preset.badgeFa}
                </span>
                <h4 className="text-sm font-black text-[var(--label)] m-0 mt-1">
                  {preset.nameFa}
                </h4>
              </div>
            </div>
          </div>

          <p className="text-xs text-[var(--label-2)] leading-relaxed m-0">
            {preset.descriptionFa}
          </p>

          {/* Macros Bar */}
          <div className="grid grid-cols-4 gap-2 pt-2 border-t border-[var(--sep)] text-center">
            <div className="p-2 rounded-xl bg-[var(--surface-2)]/60 border border-[var(--sep)]">
              <div className="text-[10px] text-[var(--label-3)]">کالری روزانه</div>
              <div className="text-xs font-black text-[var(--label)] mt-0.5">
                {toPersianDigits(preset.targetKcalAvg)} kcal
              </div>
            </div>
            <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400">
              <div className="text-[10px]">پروتئین</div>
              <div className="text-xs font-black mt-0.5">
                {toPersianDigits(preset.proteinAvg)}g
              </div>
            </div>
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
              <div className="text-[10px]">کربوهیدرات</div>
              <div className="text-xs font-black mt-0.5">
                {toPersianDigits(preset.carbsAvg)}g
              </div>
            </div>
            <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
              <div className="text-[10px]">چربی مفید</div>
              <div className="text-xs font-black mt-0.5">
                {toPersianDigits(preset.fatAvg)}g
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-2 border-t border-[var(--sep)] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setPreviewDetailItem({ type: 'diet', item: preset })}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] bg-[var(--surface-2)] cursor-pointer"
          >
            برنامه ۷ روزه
          </button>

          <button
            type="button"
            onClick={() => handleOpenAssignModal('diet', preset.nameFa, preset)}
            className="px-4 py-1.5 rounded-xl text-xs font-black text-white bg-emerald-600 hover:bg-emerald-500 shadow-xs cursor-pointer transition-all flex items-center gap-1.5"
          >
            <Icon name="check" size={13} />
            <span>اعمال رژیم روی شاگرد</span>
          </button>
        </div>
      </div>
    ))}
  </div>

  {/* Frequent Meal Combos Section */}
  <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-3">
    <div className="flex items-center gap-2">
      <Icon name="utensils" size={16} className="text-amber-500" />
      <h4 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
        کمبوهای آماده و سریع وعده‌های ورزشی (Iranian Athletic Combos)
      </h4>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
      {(MEAL_COMBOS_BY_SLOT.breakfast || []).slice(0, 3).map((combo, idx) => (
        <div
          key={combo.id || idx}
          className="p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] space-y-2"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-black text-[var(--label)]">{combo.title}</span>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              {combo.badge}
            </span>
          </div>
          <p className="text-[11px] text-[var(--label-2)] m-0">{combo.desc}</p>
        </div>
      ))}
    </div>
  </div>
</div>
  )
}
