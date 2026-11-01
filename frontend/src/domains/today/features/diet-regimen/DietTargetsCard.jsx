import { WEEK_DAYS_FA } from '../../../nutrition/lib/diet/diet-service.js'

export default function DietTargetsCard({
  formData,
  dayIndex,
  targetCopyDay,
  setTargetCopyDay,
  onDuplicateToDay,
  onUpdateField,
}) {
  return (
    <div className="p-3.5 rounded-2xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-[var(--label)]">اهداف عددی روز (معیار کالری‌شمار):</span>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-[var(--label-3)]">کپی این روز به:</span>
          <select
            value={targetCopyDay}
            onChange={e => setTargetCopyDay(Number(e.target.value))}
            className="p-1 text-xs rounded-lg bg-[var(--surface-2)] border border-black/10 dark:border-white/10"
          >
            {WEEK_DAYS_FA.filter(w => w.idx !== dayIndex).map(w => (
              <option key={w.idx} value={w.idx}>{w.name}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onDuplicateToDay(dayIndex, targetCopyDay)}
            className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] font-bold text-xs cursor-pointer"
          >
            کپی
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <div>
          <span className="text-[10px] text-[var(--label-2)] block mb-1">کالری کل</span>
          <input
            type="number"
            value={formData.targetKcal || ''}
            onChange={e => onUpdateField('targetKcal', Number(e.target.value))}
            className="w-full text-center font-black p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono text-emerald-600 dark:text-emerald-400"
          />
        </div>
        <div>
          <span className="text-[10px] text-[var(--label-2)] block mb-1">پروتئین (گرم)</span>
          <input
            type="number"
            value={formData.proteinGrams || ''}
            onChange={e => onUpdateField('proteinGrams', Number(e.target.value))}
            className="w-full text-center font-bold p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
          />
        </div>
        <div>
          <span className="text-[10px] text-[var(--label-2)] block mb-1">کربوهیدرات (گرم)</span>
          <input
            type="number"
            value={formData.carbsGrams || ''}
            onChange={e => onUpdateField('carbsGrams', Number(e.target.value))}
            className="w-full text-center font-bold p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
          />
        </div>
        <div>
          <span className="text-[10px] text-[var(--label-2)] block mb-1">چربی (گرم)</span>
          <input
            type="number"
            value={formData.fatGrams || ''}
            onChange={e => onUpdateField('fatGrams', Number(e.target.value))}
            className="w-full text-center font-bold p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 font-mono"
          />
        </div>
      </div>

      <div>
        <input
          type="text"
          value={formData.coachNotes || ''}
          onChange={e => onUpdateField('coachNotes', e.target.value)}
          placeholder="نکته یا توصیه رژیمی این روز (اختیاری)"
          className="w-full p-2 text-xs rounded-xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10"
        />
      </div>
    </div>
  )
}
