import Icon from '@shared/ui/Icon.jsx'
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
    <div className="space-y-3">
      {/* Day Type & Macro Targets Card */}
      <section className="card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 space-y-4" data-tone="emerald">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="m-0 text-sm font-black text-[var(--label)]">اهداف عددی روز</h2>
            <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
              این مقادیر به‌عنوان سقف روزانه در کالری‌شمار همگام می‌شوند
            </p>
          </div>
        </div>

        {/* Workout Day vs Rest Day Toggle */}
        <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--surface-2)] p-1">
          <button
            type="button"
            onClick={() => onUpdateField('isRestDay', false)}
            className={`min-h-10 cursor-pointer rounded-xl text-xs font-extrabold transition-colors ${
              !formData.isRestDay
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            روز تمرین
          </button>
          <button
            type="button"
            onClick={() => onUpdateField('isRestDay', true)}
            className={`min-h-10 cursor-pointer rounded-xl text-xs font-extrabold transition-colors ${
              formData.isRestDay
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            روز استراحت
          </button>
        </div>

        {/* 2x2 Macro Inputs */}
        <div className="grid grid-cols-2 gap-2.5">
          <label className="block rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] px-3 py-2.5">
            <span className="block text-[11px] font-bold text-emerald-700 dark:text-emerald-300">کالری هدف (kcal)</span>
            <input
              type="number"
              inputMode="numeric"
              value={formData.targetKcal || ''}
              onChange={e => onUpdateField('targetKcal', Number(e.target.value))}
              className="mt-1 w-full bg-transparent text-base font-black tabular-nums text-[var(--label)] outline-none"
            />
          </label>
          <label className="block rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2.5">
            <span className="block text-[11px] font-bold text-[var(--label-2)]">پروتئین (گرم)</span>
            <input
              type="number"
              inputMode="numeric"
              value={formData.proteinGrams || ''}
              onChange={e => onUpdateField('proteinGrams', Number(e.target.value))}
              className="mt-1 w-full bg-transparent text-base font-black tabular-nums text-[var(--label)] outline-none"
            />
          </label>
          <label className="block rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2.5">
            <span className="block text-[11px] font-bold text-[var(--label-2)]">کربوهیدرات (گرم)</span>
            <input
              type="number"
              inputMode="numeric"
              value={formData.carbsGrams || ''}
              onChange={e => onUpdateField('carbsGrams', Number(e.target.value))}
              className="mt-1 w-full bg-transparent text-base font-black tabular-nums text-[var(--label)] outline-none"
            />
          </label>
          <label className="block rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2.5">
            <span className="block text-[11px] font-bold text-[var(--label-2)]">چربی (گرم)</span>
            <input
              type="number"
              inputMode="numeric"
              value={formData.fatGrams || ''}
              onChange={e => onUpdateField('fatGrams', Number(e.target.value))}
              className="mt-1 w-full bg-transparent text-base font-black tabular-nums text-[var(--label)] outline-none"
            />
          </label>
        </div>

        {/* Coach / Personal Note */}
        <label className="block">
          <span className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">
            یادداشت یا توصیهٔ این روز (اختیاری)
          </span>
          <textarea
            rows={2}
            value={formData.coachNotes || ''}
            onChange={e => onUpdateField('coachNotes', e.target.value)}
            placeholder="مثلاً: نوشیدن آب بیشتر یا زمان‌بندی کربوهیدرات پیش از تمرین..."
            className="w-full resize-none rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 text-xs font-bold leading-relaxed text-[var(--label)] outline-none focus:border-emerald-500"
          />
        </label>
      </section>

      {/* Quick Copy Day Card */}
      <section className="card rounded-3xl border border-[var(--sep)] bg-[var(--surface-1)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h3 className="m-0 text-xs font-black text-[var(--label)]">کپی برنامهٔ این روز به روز دیگر</h3>
            <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
              تمام وعده‌ها و اهداف این روز در روز مقصد کپی می‌شوند
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={targetCopyDay}
              onChange={e => setTargetCopyDay(Number(e.target.value))}
              aria-label="انتخاب روز مقصد"
              className="min-h-10 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)] outline-none"
            >
              {WEEK_DAYS_FA.filter(w => w.idx !== dayIndex).map(w => (
                <option key={w.idx} value={w.idx}>{w.name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onDuplicateToDay(dayIndex, targetCopyDay)}
              className="flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-extrabold text-white hover:bg-emerald-700"
            >
              <Icon name="clipboard" size={13} />
              <span>کپی</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
