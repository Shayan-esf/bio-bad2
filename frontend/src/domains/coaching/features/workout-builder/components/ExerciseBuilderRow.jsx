import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Thumb } from '../../../../media/index.js'
import { WorkoutSetSchemePicker } from '../../../../workout/index.js'

const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)]'
const SPRING = { type: 'spring', stiffness: 420, damping: 30 }

const inputClass = `h-11 w-full min-w-0 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2 text-center text-base font-extrabold text-[var(--label)] outline-none transition-[border-color,box-shadow] focus:border-[var(--amber)] focus:ring-2 focus:ring-[var(--amber)]/25 min-[768px]:h-9 min-[768px]:text-[12px]`

function Field({ label, wide = false, children }) {
  return (
    <div
      className={`flex min-w-0 flex-col gap-1 ${
        wide ? 'col-span-2 min-[480px]:col-span-3 min-[768px]:col-span-1' : ''
      }`}
    >
      <span className="text-[10.5px] font-extrabold text-[var(--label-3)] min-[768px]:text-[10px]">
        {label}
      </span>
      <div className="flex min-w-0 items-center gap-1">{children}</div>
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
  const reduce = useReducedMotion()
  const isCritical = contraindication?.severity === 'critical'

  return (
    <div
      className={`relative flex flex-col gap-2.5 overflow-hidden rounded-2xl border p-3 min-[768px]:grid min-[768px]:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] min-[768px]:items-start min-[768px]:gap-3 min-[768px]:rounded-none min-[768px]:border-x-0 min-[768px]:border-t-0 min-[768px]:border-b min-[768px]:bg-transparent min-[768px]:px-1 min-[768px]:py-2.5 ${
        isSuperset
          ? 'border-[var(--purple)]/35 bg-[var(--purple)]/6 min-[768px]:bg-[var(--purple)]/5'
          : 'border-[var(--sep)] bg-[var(--surface-2)]/45'
      }`}
    >
      {isSuperset && (
        <motion.span
          aria-hidden="true"
          initial={reduce ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={SPRING}
          className="absolute inset-y-2 start-0 w-[3px] origin-top rounded-full bg-[var(--purple)]"
        />
      )}

      <div className="flex min-w-0 items-start gap-2.5">
        <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--amber)] min-[768px]:h-9 min-[768px]:w-9">
          {catEx ? <Thumb ex={catEx} /> : <Icon name="dumbbell" size={17} />}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <span className="break-words text-[13px] font-black leading-5 text-[var(--label)] min-[768px]:text-[12.5px]">
              {ex.name}
            </span>

            {isSuperset && (
              <motion.span
                initial={reduce ? false : { scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={SPRING}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--purple)]/30 bg-[var(--purple)]/12 px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--purple)]"
              >
                سوپرست {ex.supersetGroup || 'A'}
                {toPersianDigits(ex.supersetOrder || 1)}
              </motion.span>
            )}

            {catEx?.t && (
              <span className="rounded-md border border-[var(--sep)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
                {catEx.t}
              </span>
            )}
          </div>

          {contraindication && (
            <motion.button
              type="button"
              onClick={() => onOpenCaution({ exId: ex.id, exName: ex.name, ...contraindication })}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              className={`mt-1.5 inline-flex min-h-9 max-w-full items-center gap-1 rounded-lg border px-2 py-1 text-[10.5px] font-extrabold transition-colors min-[768px]:min-h-0 ${FOCUS_RING} ${
                isCritical
                  ? 'border-[var(--red)]/35 bg-[var(--red)]/10 text-[var(--red)]'
                  : 'border-[var(--amber)]/35 bg-[var(--amber)]/10 text-[var(--amber)]'
              }`}
            >
              <Icon name="alertTriangle" size={11} className="shrink-0" />
              <span className="truncate">{contraindication.label}</span>
            </motion.button>
          )}

          {isSuperset && (
            <motion.div
              initial={reduce ? false : { opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: reduce ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-1 flex items-start gap-1 rounded-lg bg-[var(--purple)]/8 px-2 py-1 text-[10.5px] font-bold leading-6 text-[var(--purple)]"
            >
              <Icon name="bolt" size={11} className="mt-1 shrink-0" />
              <span>
                انتقال سریع به حرکت بعدی — استراحت میانی{' '}
                {toPersianDigits(ex.interExerciseRestSec || 10)} ثانیه
              </span>
            </motion.div>
          )}

          {ex.cue ? (
            <div className="mt-1 break-words text-[10.5px] leading-6 text-[var(--label-3)]">
              نکته: {ex.cue}
            </div>
          ) : catEx?.eq ? (
            <div className="mt-1 break-words text-[10.5px] leading-6 text-[var(--label-3)]">
              تجهیزات: {catEx.eq}
            </div>
          ) : null}
        </div>

        <motion.button
          type="button"
          onClick={() => onRemove(ex.id)}
          aria-label={`حذف حرکت ${ex.name}`}
          whileTap={reduce ? undefined : { scale: 0.9 }}
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-transparent text-[var(--label-3)] transition-colors hover:bg-[var(--red)]/10 hover:text-[var(--red)] active:bg-[var(--red)]/10 active:text-[var(--red)] ${FOCUS_RING}`}
        >
          <Icon name="trash" size={16} />
        </motion.button>
      </div>

      <div className="grid grid-cols-2 gap-2 min-[480px]:grid-cols-3 min-[768px]:grid-cols-5">
        <Field label="ست">
          <WorkoutSetSchemePicker
            mode="input"
            type="number"
            value={ex.sets}
            onChange={val => onUpdateField(ex.id, 'sets', val)}
            onSelect={scheme => onApplySetScheme(ex.id, scheme)}
            className="min-w-0 flex-1"
            inputWidth="w-full"
            placeholder="ست"
          />
          <motion.button
            type="button"
            onClick={() => onToggleSuperset(ex)}
            aria-pressed={isSuperset ? 'true' : 'false'}
            title={isSuperset ? 'خروج از سوپرست' : 'باندل کردن به عنوان سوپرست (A1/A2)'}
            whileTap={reduce ? undefined : { scale: 0.92 }}
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border text-[10.5px] font-black transition-colors min-[768px]:h-9 min-[768px]:w-9 ${FOCUS_RING} ${
              isSuperset
                ? 'border-[var(--purple)] bg-[var(--purple)] text-white shadow-[0_8px_18px_-12px_var(--purple)]'
                : 'border-[var(--sep)] bg-transparent text-[var(--label-3)] active:bg-[var(--surface-3)]'
            }`}
          >
            SS
          </motion.button>
        </Field>

        <Field label="تکرار">
          <WorkoutSetSchemePicker
            mode="input"
            value={ex.reps}
            onChange={val => onUpdateField(ex.id, 'reps', val)}
            onSelect={scheme => onApplySetScheme(ex.id, scheme)}
            className="min-w-0 flex-1"
            inputWidth="w-full"
            placeholder="تکرار"
          />
        </Field>

        <Field label="RPE">
          <input
            type="text"
            value={ex.rpe}
            aria-label={`RPE حرکت ${ex.name}`}
            onChange={e => onUpdateField(ex.id, 'rpe', e.target.value)}
            className={`${inputClass} text-[var(--amber)]`}
          />
        </Field>

        <Field label="استراحت (ثانیه)">
          <input
            type="number"
            value={ex.restSec}
            aria-label={`استراحت حرکت ${ex.name} بر حسب ثانیه`}
            onChange={e => onUpdateField(ex.id, 'restSec', e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field label="بار هدف" wide>
          <input
            type="text"
            value={ex.load}
            placeholder="مثلاً ۸۵ کیلو"
            aria-label={`بار هدف حرکت ${ex.name}`}
            onChange={e => onUpdateField(ex.id, 'load', e.target.value)}
            className={inputClass}
          />
          <motion.button
            type="button"
            onClick={() => onOpenLoadCalculator({ exId: ex.id, exName: ex.name, baseOneRm })}
            whileTap={reduce ? undefined : { scale: 0.94 }}
            className={`h-11 shrink-0 whitespace-nowrap rounded-xl border border-[var(--sep)] bg-transparent px-2.5 text-[10.5px] font-black text-[var(--label-2)] transition-colors hover:bg-[var(--surface-3)] active:bg-[var(--surface-3)] min-[768px]:h-9 ${FOCUS_RING}`}
            title="محاسبه بار بر پایه درصد ۱RM"
          >
            ٪۱RM
          </motion.button>
        </Field>
      </div>
    </div>
  )
}
