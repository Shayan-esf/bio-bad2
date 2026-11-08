import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'
import { oneRepMaxSheet } from '@domains/workout/index.js'

const PRESETS = [65, 70, 75, 80, 85, 90]
const EASE = [0.22, 1, 0.36, 1]
const fa = toPersianDigits

export function oneRmLoadKg(baseOneRm, pct) {
  return Math.round(((baseOneRm * pct) / 100) / 2.5) * 2.5
}

export default function OneRmLoadSheet({ calc, onApply, close }) {
  const reduce = useReducedMotion()
  const baseOneRm = Number(calc?.baseOneRm) || 0

  return (
    <SheetShell
      title="بار هدف از روی درصد ۱RM"
      subtitle={calc?.exName}
      icon="dumbbell"
      onClose={close}
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
        className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--amber)]/30 bg-[var(--amber)]/8 px-3.5 py-3"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--amber)]/15 text-[var(--amber)]">
            <Icon name="dumbbell" size={15} />
          </span>
          <span className="text-[11.5px] font-extrabold leading-5 text-[var(--label-3)]">
            پایه ۱RM تخمینی این حرکت
          </span>
        </span>
        <motion.span
          key={baseOneRm}
          initial={reduce ? false : { scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 420, damping: 26 }}
          className="shrink-0 font-mono text-[19px] font-black tabular-nums text-[var(--label)]"
        >
          {fa(baseOneRm)} <span className="text-[11px] font-bold text-[var(--label-3)]">کیلوگرم</span>
        </motion.span>
      </motion.div>

      <div className="grid grid-cols-3 gap-2">
        {PRESETS.map((pct, idx) => {
          const kg = oneRmLoadKg(baseOneRm, pct)
          return (
            <motion.button
              key={pct}
              type="button"
              onClick={() => {
                onApply(pct, kg)
                close()
              }}
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.22,
                delay: reduce ? 0 : idx * 0.035,
                ease: EASE,
              }}
              whileTap={reduce ? undefined : { scale: 0.94 }}
              className="flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2 py-2 transition-colors hover:border-[var(--amber)]/60 hover:bg-[var(--surface-2)] active:border-[var(--amber)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)]"
            >
              <span className="text-[13.5px] font-black text-[var(--label)]">{fa(pct)}٪</span>
              <span className="font-mono text-[11px] font-bold tabular-nums text-[var(--label-2)]">
                {fa(kg)} کیلو
              </span>
            </motion.button>
          )
        })}
      </div>

      <p className="m-0 flex items-start gap-1.5 rounded-xl bg-[var(--surface-2)] px-2.5 py-2 text-[11px] font-medium leading-6 text-[var(--label-3)]">
        <Icon name="info" size={13} className="mt-1 shrink-0" />
        <span>
          وزن به نزدیک‌ترین ۲/۵ کیلوگرم گرد می‌شود و در فیلد «بار هدف» همین حرکت نوشته می‌شود.
        </span>
      </p>

      <div className="pt-2 border-t border-[var(--sep)]/60">
        <button
          type="button"
          onClick={() => {
            close()
            oneRepMaxSheet({
              initialWeight: baseOneRm || 100,
              initialReps: 1,
              exerciseName: calc?.exName || '',
              onApply: (newOneRm) => {
                onApply(100, newOneRm)
              },
            })
          }}
          className="w-full h-11 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 font-bold text-xs border border-blue-500/20 flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
        >
          <Icon name="calculator" size={14} />
          <span>ماشین‌حساب پیشرفته و زون‌های تمرینی 1RM</span>
        </button>
      </div>
    </SheetShell>
  )
}
