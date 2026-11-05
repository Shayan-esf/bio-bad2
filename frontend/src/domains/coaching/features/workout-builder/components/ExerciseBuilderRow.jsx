import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Thumb } from '../../../../media/index.js'
import { WorkoutSetSchemePicker } from '../../../../workout/index.js'

// One grid template for the header row and every exercise row, so the desktop columns
// can never drift out of alignment with each other.
export const BUILDER_GRID =
  'grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-[minmax(0,1fr)_6rem_8.5rem_3.5rem_5.5rem_10rem_5rem] md:items-center md:gap-2'

export const BUILDER_GRID_LABELS = ['حرکت', 'ست', 'تکرار', 'RPE', 'استراحت', 'بار هدف', '']

const inputBase =
  'rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-1.5 py-1 text-center text-xs font-bold text-[var(--label)] focus:outline-none focus:border-[color-mix(in_oklab,var(--amber)_55%,transparent)]'

function Cell({ label, className = '', children }) {
  return (
    <div className={`text-center ${className}`}>
      {label && <span className="mb-1 block text-[9.5px] text-[var(--label-3)] md:hidden">{label}</span>}
      <div className="flex h-full items-center justify-center md:h-auto">{children}</div>
    </div>
  )
}

export default function ExerciseBuilderRow({
  ex,
  catEx,
  contraindication,
  isSuperset,
  baseOneRm,
  onUpdateField,
  onApplySetScheme,
  onToggleSuperset,
  onRemove,
  onOpenLoadCalculator,
  onOpenCaution,
}) {
  return (
    <div
      className={`${BUILDER_GRID} rounded-2xl border p-3 md:rounded-none md:border-0 md:border-b md:border-[var(--sep)] md:p-2 ${
        isSuperset
          ? 'border-[color-mix(in_oklab,var(--purple)_35%,transparent)] bg-[color-mix(in_oklab,var(--purple)_8%,transparent)] md:border-s-4 md:border-s-[var(--purple)]'
          : 'border-[var(--sep)] bg-[var(--surface-2)]/40'
      }`}
    >
      {/* Identity: thumb, name, badges, coach note */}
      <div className="col-span-2 flex min-w-0 items-start gap-2.5 sm:col-span-4 md:col-span-1">
        {catEx ? (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[var(--sep)] bg-[var(--surface)] md:h-9 md:w-9">
            <Thumb ex={catEx} />
          </div>
        ) : (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--sep)] bg-[color-mix(in_oklab,var(--amber)_12%,transparent)] text-[var(--amber)] md:h-9 md:w-9">
            <Icon name="dumbbell" size={16} />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-xs font-extrabold text-[var(--label)]">{ex.name}</span>

            {isSuperset && (
              <span className="rounded bg-[color-mix(in_oklab,var(--purple)_16%,transparent)] px-1.5 py-0.5 text-[10px] font-black text-[var(--purple)]">
                سوپرست {ex.supersetGroup || 'A'}
                {toPersianDigits(ex.supersetOrder || 1)}
              </span>
            )}

            {catEx?.t && (
              <span className="rounded border border-[var(--sep)] px-1.5 py-0.5 text-[10px] text-[var(--label-2)]">
                {catEx.t}
              </span>
            )}
          </div>

          {contraindication && (
            <button
              type="button"
              onClick={() => onOpenCaution({ exId: ex.id, exName: ex.name, ...contraindication })}
              className={`mt-1 inline-flex max-w-full items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[10px] font-bold cursor-pointer ${
                contraindication.severity === 'critical'
                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  : 'border-[color-mix(in_oklab,var(--amber)_30%,transparent)] bg-[color-mix(in_oklab,var(--amber)_12%,transparent)] text-[var(--amber)]'
              }`}
            >
              <Icon name="alertTriangle" size={11} className="shrink-0" />
              <span className="truncate">{contraindication.label}</span>
            </button>
          )}

          {isSuperset && (
            <div className="mt-1 flex items-center gap-1 text-[10px] font-bold text-[var(--purple)]">
              <Icon name="bolt" size={11} />
              <span>
                انتقال سریع به حرکت بعدی — استراحت میانی {toPersianDigits(ex.interExerciseRestSec || 10)} ثانیه
              </span>
            </div>
          )}

          {ex.cue ? (
            <div className="mt-1 text-[10.5px] leading-relaxed text-[var(--label-3)]">نکته: {ex.cue}</div>
          ) : catEx?.eq ? (
            <div className="mt-1 text-[10.5px] leading-relaxed text-[var(--label-3)]">تجهیزات: {catEx.eq}</div>
          ) : null}
        </div>
      </div>

      {/* Sets + superset toggle */}
      <Cell label="ست">
        <div className="flex items-center justify-center gap-1">
          <WorkoutSetSchemePicker
            mode="input"
            type="number"
            value={ex.sets}
            onChange={val => onUpdateField(ex.id, 'sets', val)}
            onSelect={scheme => onApplySetScheme(ex.id, scheme)}
            inputWidth="w-full md:w-10"
            placeholder="ست"
          />
          <button
            type="button"
            onClick={() => onToggleSuperset(ex)}
            aria-pressed={isSuperset ? 'true' : 'false'}
            title={isSuperset ? 'خروج از سوپرست' : 'باندل کردن به عنوان سوپرست (A1/A2)'}
            className={`shrink-0 rounded-lg border px-1.5 py-1 text-[10px] font-bold cursor-pointer ${
              isSuperset
                ? 'border-[var(--purple)] bg-[var(--purple)] text-white'
                : 'border-[var(--sep)] text-[var(--label-3)] hover:text-[var(--purple)]'
            }`}
          >
            SS
          </button>
        </div>
      </Cell>

      {/* Reps */}
      <Cell label="تکرار">
        <WorkoutSetSchemePicker
          mode="input"
          value={ex.reps}
          onChange={val => onUpdateField(ex.id, 'reps', val)}
          onSelect={scheme => onApplySetScheme(ex.id, scheme)}
          inputWidth="w-full md:w-20"
          placeholder="تکرار"
        />
      </Cell>

      {/* RPE */}
      <Cell label="RPE">
        <input
          type="text"
          value={ex.rpe}
          aria-label={`RPE حرکت ${ex.name}`}
          onChange={e => onUpdateField(ex.id, 'rpe', e.target.value)}
          className={`w-full text-[var(--amber)] ${inputBase}`}
        />
      </Cell>

      {/* Rest */}
      <Cell label="استراحت">
        <div className="flex items-center justify-center gap-1">
          <input
            type="number"
            value={ex.restSec}
            aria-label={`استراحت حرکت ${ex.name} بر حسب ثانیه`}
            onChange={e => onUpdateField(ex.id, 'restSec', e.target.value)}
            className={`w-full font-mono md:w-12 ${inputBase}`}
          />
          <span className="hidden text-[10px] text-[var(--label-3)] md:inline">ثانیه</span>
        </div>
      </Cell>

      {/* Target load + %1RM sheet */}
      <Cell label="بار هدف" className="sm:col-span-3 md:col-span-1">
        <div className="flex items-center justify-center gap-1">
          <input
            type="text"
            value={ex.load}
            placeholder="مثلاً ۸۵کیلو"
            aria-label={`بار هدف حرکت ${ex.name}`}
            onChange={e => onUpdateField(ex.id, 'load', e.target.value)}
            className={`w-full md:w-20 ${inputBase}`}
          />
          <button
            type="button"
            onClick={() => onOpenLoadCalculator({ exId: ex.id, exName: ex.name, baseOneRm })}
            className="shrink-0 rounded-lg border border-[var(--sep)] px-1.5 py-1 text-[10px] font-black text-[var(--label-2)] hover:border-[color-mix(in_oklab,var(--purple)_45%,transparent)] hover:text-[var(--purple)] cursor-pointer"
            title="محاسبه بار بر پایه درصد ۱RM"
          >
            ٪۱RM
          </button>
        </div>
      </Cell>

      {/* Remove */}
      <Cell label="">
        <button
          type="button"
          onClick={() => onRemove(ex.id)}
          aria-label={`حذف حرکت ${ex.name}`}
          className="rounded-lg px-2 py-1 text-[var(--label-3)] hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
        >
          <Icon name="trash" size={14} />
        </button>
      </Cell>
    </div>
  )
}
