import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import { MACRO_SPLIT_PRESETS } from '../constants/prescription-constants.js'

const MACRO_FIELDS = [
  { key: 'calories', label: 'کالری هدف روزانه', unit: 'kcal', placeholder: '2400', color: 'var(--label)', perGram: 0 },
  { key: 'protein', label: 'پروتئین هدف', unit: 'گرم', placeholder: '160', color: 'var(--red)', perGram: 4 },
  { key: 'carbs', label: 'کربوهیدرات هدف', unit: 'گرم', placeholder: '260', color: 'var(--amber)', perGram: 4 },
  { key: 'fats', label: 'چربی‌های سالم', unit: 'گرم', placeholder: '65', color: 'var(--blue)', perGram: 9 },
]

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
  const values = { calories: caloriesInput, protein: proteinInput, carbs: carbsInput, fats: fatsInput }
  const handlers = {
    calories: onCaloriesChange,
    protein: onProteinChange,
    carbs: onCarbsChange,
    fats: onFatsChange,
  }
  const targetKcal = Number(caloriesInput) || 1

  return (
    <DossierCard
      icon="target"
      title="هدف‌های انرژی و درشت‌مغذی‌های روزانه"
      subtitle="توزیع کالری به پروتئین، کربوهیدرات و چربی؛ همگام با اپلیکیشن شاگرد"
      delay={0.06}
    >
      <div className="flex flex-col gap-2.5 rounded-xl border border-[var(--acc)]/25 bg-[var(--acc)]/6 p-2.5">
        <span className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[var(--label)]">
          <Icon name="sparkles" size={14} className="shrink-0 text-[var(--amber)]" />
          دستیار هوشمند توزیع ماکروها بر پایه کالری
        </span>

        <div className="flex flex-col gap-2 min-[520px]:flex-row min-[520px]:items-center">
          <select
            value={selectedMacroPreset}
            onChange={e => setSelectedMacroPreset(e.target.value)}
            aria-label="نسبت توزیع ماکروها"
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-[16px] font-bold text-[var(--label)] outline-none focus:border-[var(--acc)] sm:text-[12.5px] min-[520px]:max-w-xs"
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
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--acc)] px-4 text-[12px] font-black text-[var(--on-acc)] transition-transform active:scale-[0.98]"
          >
            <Icon name="refreshCw" size={14} />
            محاسبه مجدد درشت‌مغذی‌ها
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-4">
        {MACRO_FIELDS.map(field => {
          const raw = values[field.key]
          const kcal = (Number(raw) || 0) * field.perGram
          const share = field.perGram === 0 ? null : Math.round((kcal / targetKcal) * 100)
          return (
            <div
              key={field.key}
              className="flex min-w-0 flex-col gap-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5"
            >
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: field.color }} aria-hidden="true" />
                <span className="min-w-0 truncate text-[10.5px] font-extrabold text-[var(--label-3)]">
                  {field.label}
                </span>
              </span>

              <span className="flex items-baseline gap-1">
                <input
                  type="text"
                  inputMode="numeric"
                  value={raw}
                  onChange={e => handlers[field.key](e.target.value)}
                  placeholder={field.placeholder}
                  aria-label={field.label}
                  className="min-w-0 flex-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-1 py-1 text-center text-[18px] font-black tabular-nums outline-none focus:border-[var(--acc)]"
                  style={{ color: field.color }}
                />
                <span className="shrink-0 text-[10px] font-bold text-[var(--label-3)]">{field.unit}</span>
              </span>

              <span className="truncate text-[9.5px] font-semibold tabular-nums text-[var(--label-3)]">
                {share == null
                  ? 'کل انرژی دریافتی'
                  : `${toPersianDigits(kcal)} kcal (٪${caloriesInput ? toPersianDigits(share) : 0})`}
              </span>
            </div>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--blue)]/25 bg-[var(--blue)]/8 p-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--blue)]/15 text-[var(--blue)]" aria-hidden="true">
          <Icon name="droplet" size={16} />
        </span>
        <span className="text-[11.5px] font-extrabold text-[var(--label)]">هدف آب مصرفی روزانه:</span>
        <span className="flex items-baseline gap-1">
          <input
            type="text"
            inputMode="decimal"
            value={waterInput}
            onChange={e => onWaterChange(e.target.value)}
            aria-label="هدف آب مصرفی روزانه به لیتر"
            className="w-16 rounded-lg border border-[var(--blue)]/35 bg-[var(--surface)] px-1 py-1 text-center text-[16px] font-black tabular-nums text-[var(--blue)] outline-none"
          />
          <span className="text-[10.5px] font-bold text-[var(--label-3)]">لیتر</span>
        </span>
        <span className="w-full text-[10px] font-semibold text-[var(--label-3)] sm:w-auto sm:flex-1 sm:text-end">
          اتصال خودکار به نشانگر هیدراتاسیون اپلیکیشن شاگرد
        </span>
      </div>
    </DossierCard>
  )
}
