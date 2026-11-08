import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'

const EASE = [0.22, 1, 0.36, 1]
const fa = toPersianDigits

function fadeUp(reduce, delay = 0) {
  return {
    initial: reduce ? false : { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.26, delay: reduce ? 0 : delay, ease: EASE },
  }
}

function StatTile({ icon, label, value, reduce, delay, accent }) {
  return (
    <motion.div
      {...fadeUp(reduce, delay)}
      className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-2.5"
    >
      <span
        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
        style={{
          background: `color-mix(in srgb, ${accent} 12%, transparent)`,
          color: accent,
        }}
      >
        <Icon name={icon} size={15} />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-[10px] font-bold text-[var(--label-3)]">{label}</span>
        <span className="truncate text-[12.5px] font-black text-[var(--label)]">{value}</span>
      </span>
    </motion.div>
  )
}

function CheckRow({ ok, label, bad, reduce, delay }) {
  return (
    <motion.li
      {...fadeUp(reduce, delay)}
      className="flex items-start gap-2 rounded-xl bg-[var(--surface-2)] px-2.5 py-2"
    >
      <span
        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
          ok ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-[var(--surface-3)] text-[var(--label-3)]'
        }`}
      >
        <Icon name={ok ? 'check' : 'minus'} size={11} />
      </span>
      <span className={`text-[11.5px] font-bold leading-5 ${ok ? 'text-[var(--label-2)]' : 'text-[var(--label-3)]'}`}>
        {ok ? label : bad}
      </span>
    </motion.li>
  )
}

export default function SendPlanReviewSheet({
  traineeName,
  phase,
  currentWeek,
  totalWeeks,
  days = [],
  exerciseCount = 0,
  setCount = 0,
  cautionCount = 0,
  planName = '',
  split = '',
  onConfirm,
  close,
}) {
  const reduce = useReducedMotion()
  const canSend = days.length > 0 && exerciseCount > 0
  const accent = phase?.accent || 'var(--amber)'
  const progressPct = totalWeeks > 0 ? Math.min(100, Math.round((currentWeek / totalWeeks) * 100)) : 0

  return (
    <SheetShell
      title="ارسال برنامه اختصاصی"
      subtitle={traineeName}
      icon="share"
      onClose={close}
      footer={
        <>
          <Button variant="plain" onClick={close}>
            بازگشت به ویرایش
          </Button>
          <Button variant="primary" icon="check" disabled={!canSend} onClick={onConfirm}>
            تأیید و ارسال
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-2">
        <StatTile icon="calendar" label="جلسات" value={fa(days.length)} accent={accent} reduce={reduce} delay={0} />
        <StatTile icon="dumbbell" label="حرکات" value={fa(exerciseCount)} accent={accent} reduce={reduce} delay={0.04} />
        <StatTile icon="layers" label="مجموع ست" value={fa(setCount)} accent={accent} reduce={reduce} delay={0.08} />
        <StatTile
          icon="bolt"
          label="فاز فعال"
          value={phase?.shortName || '—'}
          accent={accent}
          reduce={reduce}
          delay={0.12}
        />
      </div>

      <motion.div
        {...fadeUp(reduce, 0.1)}
        className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] font-black text-[var(--label)]">
            <Icon name="target" size={14} style={{ color: accent }} />
            <span className="truncate">{phase?.name || 'فاز پریودایزیشن'}</span>
          </span>
          <span className="whitespace-nowrap text-[10.5px] font-bold text-[var(--label-3)]">
            هفته {fa(currentWeek)} از {fa(totalWeeks)}
          </span>
        </div>

        <div className="relative mt-2.5 h-2 overflow-hidden rounded-full bg-[var(--surface-3)]">
          <motion.div
            className="absolute inset-y-0 start-0 rounded-full"
            style={{ background: accent }}
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 30 }}
          />
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <span className="rounded-lg bg-[var(--surface)] px-2 py-1 font-mono text-[10px] font-bold text-[var(--label-2)]">
            RPE {phase?.rpeRange || '—'}
          </span>
          <span className="rounded-lg bg-[var(--surface)] px-2 py-1 text-[10px] font-bold text-[var(--label-2)]">
            {phase?.repRange || '—'}
          </span>
          <span className="rounded-lg bg-[var(--surface)] px-2 py-1 text-[10px] font-bold text-[var(--label-3)]">
            استراحت {phase?.restSec || '—'}
          </span>
          {split ? (
            <span className="max-w-full truncate rounded-lg bg-[var(--surface)] px-2 py-1 text-[10px] font-bold text-[var(--label-3)]">
              {split}
            </span>
          ) : null}
        </div>
      </motion.div>

      <ul className="flex list-none flex-col gap-1.5 p-0">
        <CheckRow
          ok={days.length > 0}
          label={`${fa(days.length)} جلسه تمرینی آماده ارسال است`}
          bad="هنوز جلسه‌ای ساخته نشده است"
          reduce={reduce}
          delay={0.14}
        />
        <CheckRow
          ok={exerciseCount > 0}
          label={`${fa(exerciseCount)} حرکت و ${fa(setCount)} ست ثبت شده است`}
          bad="برای جلسات هنوز حرکتی ثبت نشده است"
          reduce={reduce}
          delay={0.18}
        />
        <CheckRow
          ok={!!planName}
          label={`عنوان دوره: ${planName}`}
          bad="عنوان دوره خالی است"
          reduce={reduce}
          delay={0.22}
        />
        {cautionCount > 0 && (
          <motion.li
            {...fadeUp(reduce, 0.26)}
            className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-2.5 py-2"
          >
            <Icon name="alertTriangle" size={13} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
            <span className="text-[11.5px] font-bold leading-5 text-amber-700 dark:text-amber-300">
              {fa(cautionCount)} حرکت برای این شاگرد ملاحظه بیومکانیک دارد؛ متن هشدار در برنامه او نمایش
              داده می‌شود.
            </span>
          </motion.li>
        )}
      </ul>

      <motion.p
        {...fadeUp(reduce, 0.3)}
        className="m-0 flex items-start gap-2 rounded-xl bg-[var(--surface-2)] px-2.5 py-2 text-[11px] font-medium leading-6 text-[var(--label-3)]"
      >
        <Icon name="info" size={14} className="mt-0.5 shrink-0 text-[var(--label-3)]" />
        <span>
          با تأیید، این برنامه در صفحه «تمرین» شاگرد به‌روزرسانی و فعال می‌شود. پس از ارسال می‌توانید
          همچنان برنامه را ویرایش کنید.
        </span>
      </motion.p>
    </SheetShell>
  )
}
