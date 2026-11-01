import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { MACRO_SPLIT_PRESETS } from '../constants/prescription-constants.js'

export default function CoachMacroTargetsPanel({
  selectedMacroPreset,
  setSelectedMacroPreset,
  onAutoDistribute,
  caloriesInput,
  onCaloriesChange,
  proteinInput,
  onProteinChange,
  carbsInput,
  onCarbsChange,
  fatsInput,
  onFatsChange,
  waterInput,
  onWaterChange,
}) {
  return (
    <>
      {/* 2. Calorie-First Assistant Strip */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-500/10 via-[var(--surface-2)] to-emerald-500/10 border border-blue-500/20 space-y-2.5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5 font-black text-xs text-[var(--label)]">
            <Icon name="sparkles" size={14} className="text-amber-500" />
            <span>دستیار هوشمند توزیع ماکروها بر پایه کالری:</span>
          </div>
          <span className="text-[11px] text-[var(--label-3)]">
            کالری هدف را مشخص کنید و ماکروها را با نسبت‌های علمی تقسیم نمایید.
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={selectedMacroPreset}
            onChange={e => setSelectedMacroPreset(e.target.value)}
            className="flex-1 sm:max-w-xs px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs font-bold text-[var(--label)] cursor-pointer"
          >
            {MACRO_SPLIT_PRESETS.map(preset => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onAutoDistribute}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-xs cursor-pointer transition-all active:scale-95 shrink-0"
          >
            <Icon name="refreshCw" size={12} />
            <span>محاسبه مجدد درشت‌مغذی‌ها</span>
          </button>
        </div>
      </div>

      {/* 3. 4-Grid Macro Inputs with Fluid String Buffers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {/* Target Calories */}
        <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
          <div className="text-[11px] font-bold text-[var(--label-3)]">کالری هدف روزانه</div>
          <div className="flex items-center justify-center gap-1">
            <input
              type="text"
              inputMode="numeric"
              value={caloriesInput}
              onChange={e => onCaloriesChange(e.target.value)}
              placeholder="2400"
              className="w-24 text-center font-black font-mono text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] focus:outline-none focus:border-emerald-500"
            />
            <span className="text-[10px] text-[var(--label-3)]">kcal</span>
          </div>
          <div className="text-[9.5px] text-[var(--label-3)]">کل انرژی دریافتی</div>
        </div>

        {/* Protein */}
        <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
          <div className="text-[11px] font-bold text-rose-500">پروتئین هدف</div>
          <div className="flex items-center justify-center gap-1">
            <input
              type="text"
              inputMode="numeric"
              value={proteinInput}
              onChange={e => onProteinChange(e.target.value)}
              placeholder="160"
              className="w-20 text-center font-black font-mono text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-rose-500 focus:outline-none focus:border-rose-500"
            />
            <span className="text-[10px] text-[var(--label-3)]">گرم</span>
          </div>
          <div className="text-[9.5px] text-[var(--label-3)]">
            {toPersianDigits((Number(proteinInput) || 0) * 4)} kcal (٪{caloriesInput ? toPersianDigits(Math.round((((Number(proteinInput) || 0) * 4) / (Number(caloriesInput) || 1)) * 100)) : 0})
          </div>
        </div>

        {/* Carbs */}
        <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
          <div className="text-[11px] font-bold text-amber-500">کربوهیدرات هدف</div>
          <div className="flex items-center justify-center gap-1">
            <input
              type="text"
              inputMode="numeric"
              value={carbsInput}
              onChange={e => onCarbsChange(e.target.value)}
              placeholder="260"
              className="w-20 text-center font-black font-mono text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-amber-500 focus:outline-none focus:border-amber-500"
            />
            <span className="text-[10px] text-[var(--label-3)]">گرم</span>
          </div>
          <div className="text-[9.5px] text-[var(--label-3)]">
            {toPersianDigits((Number(carbsInput) || 0) * 4)} kcal (٪{caloriesInput ? toPersianDigits(Math.round((((Number(carbsInput) || 0) * 4) / (Number(caloriesInput) || 1)) * 100)) : 0})
          </div>
        </div>

        {/* Fats */}
        <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-1">
          <div className="text-[11px] font-bold text-blue-500">چربی‌های سالم</div>
          <div className="flex items-center justify-center gap-1">
            <input
              type="text"
              inputMode="numeric"
              value={fatsInput}
              onChange={e => onFatsChange(e.target.value)}
              placeholder="65"
              className="w-20 text-center font-black font-mono text-lg py-0.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-blue-500 focus:outline-none focus:border-blue-500"
            />
            <span className="text-[10px] text-[var(--label-3)]">گرم</span>
          </div>
          <div className="text-[9.5px] text-[var(--label-3)]">
            {toPersianDigits((Number(fatsInput) || 0) * 9)} kcal (٪{caloriesInput ? toPersianDigits(Math.round((((Number(fatsInput) || 0) * 9) / (Number(caloriesInput) || 1)) * 100)) : 0})
          </div>
        </div>
      </div>

      {/* Water Target Strip */}
      <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-between text-xs text-blue-700 dark:text-blue-300">
        <div className="flex items-center gap-2">
          <Icon name="droplet" size={15} className="text-blue-500" />
          <span className="font-bold">هدف آب مصرفی روزانه:</span>
          <input
            type="text"
            inputMode="decimal"
            value={waterInput}
            onChange={e => onWaterChange(e.target.value)}
            className="w-16 text-center font-black font-mono text-xs py-0.5 rounded-md border border-blue-400/40 bg-[var(--surface)] text-blue-600 focus:outline-none"
          />
          <span className="font-mono">لیتر</span>
        </div>
        <span className="text-[10.5px] opacity-80 hidden sm:inline">
          اتصال خودکار به نشانگر هیدراتاسیون اپلیکیشن شاگرد
        </span>
      </div>
    </>
  )
}
