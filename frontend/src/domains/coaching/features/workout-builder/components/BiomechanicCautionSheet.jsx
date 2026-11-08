import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'

const EASE = [0.22, 1, 0.36, 1]

export default function BiomechanicCautionSheet({ caution, traineeNotes, onAddCue, close }) {
  const reduce = useReducedMotion()
  const isCritical = caution?.severity === 'critical'
  const accent = isCritical ? 'var(--red)' : 'var(--amber)'
  const history = [
    { label: 'سوابق ثبت‌شده در پرونده', value: traineeNotes?.injuries || 'ندارد' },
    { label: 'پرهیزهای اعلامی مربی', value: traineeNotes?.prohibitedExercises || 'ندارد' },
  ]

  return (
    <SheetShell
      title="ملاحظه بیومکانیک"
      subtitle={caution?.exName}
      icon="alertTriangle"
      onClose={close}
      footer={
        <Button
          variant="primary"
          icon="check"
          onClick={() => {
            onAddCue()
            close()
          }}
        >
          تأیید مربی و افزودن نکته احتیاطی به حرکت
        </Button>
      }
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
        className="relative overflow-hidden rounded-2xl border px-3.5 py-3"
        style={{
          borderColor: `color-mix(in srgb, ${accent} 32%, var(--sep))`,
          background: `color-mix(in srgb, ${accent} 9%, transparent)`,
        }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-0 start-0 w-[3px]"
          style={{ background: accent }}
        />
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-black"
          style={{
            background: `color-mix(in srgb, ${accent} 14%, transparent)`,
            color: accent,
          }}
        >
          <Icon name="alertTriangle" size={12} />
          دسته‌بندی محدودیت
        </span>
        <strong
          className="mt-1.5 block break-words text-[13.5px] font-black leading-6"
          style={{ color: isCritical ? 'var(--red)' : 'var(--label)' }}
        >
          {caution?.label}
        </strong>
        <p className="m-0 mt-1 text-[12px] leading-7 text-[var(--label-2)]">{caution?.cue}</p>
      </motion.div>

      <div className="flex flex-col gap-2">
        {history.map((row, idx) => (
          <motion.div
            key={row.label}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.22, delay: reduce ? 0 : 0.06 + idx * 0.05, ease: EASE }}
            className="flex flex-col gap-0.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2.5"
          >
            <span className="text-[10.5px] font-extrabold text-[var(--label-3)]">{row.label}</span>
            <span className="break-words text-[11.5px] leading-6 text-[var(--label-2)]">
              {row.value}
            </span>
          </motion.div>
        ))}
      </div>
    </SheetShell>
  )
}
