import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'

const fa = toPersianDigits

const EASE = [0.22, 1, 0.36, 1]
const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)]'

const STATUSES = [
  { value: 'present', label: 'حاضر', color: 'var(--green)' },
  { value: 'late', label: 'تأخیر', color: 'var(--amber)' },
  { value: 'absent', label: 'غایب', color: 'var(--red)' },
]

const STATUS_COLORS = Object.fromEntries(STATUSES.map(s => [s.value, s.color]))

export default function AttendanceSheet({ attendanceClass, onSubmit, onClose }) {
  const reduce = useReducedMotion()
  const enrolled = attendanceClass.enrolledTrainees || []
  const [records, setRecords] = useState(() =>
    Object.fromEntries(enrolled.map(name => [name, 'present']))
  )

  const markAllPresent = () => {
    setRecords(Object.fromEntries(enrolled.map(name => [name, 'present'])))
  }

  const submit = () => {
    onSubmit(attendanceClass.id, records)
    onClose()
  }

  const counts = STATUSES.map(status => ({
    ...status,
    count: enrolled.filter(name => (records[name] || 'present') === status.value).length,
  }))

  return (
    <SheetShell
      title={`ثبت حضور و غیاب: ${attendanceClass.title}`}
      subtitle={`جلسه ${fa((attendanceClass.completedSessions || 0) + 1)} از ${fa(attendanceClass.totalPlannedSessions || 12)}`}
      icon="checkCircle"
      onClose={onClose}
      footer={
        <>
          <Button variant="plain" onClick={onClose}>انصراف</Button>
          <Button variant="primary" icon="check" className="!text-[12.5px]" onClick={submit}>
            ثبت قطعی حضور و کسر جلسه
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11.5px] font-black text-[var(--label-2)]">
          لیست اعضای حاضر در جلسه:
        </span>
        <motion.button
          type="button"
          onClick={markAllPresent}
          whileTap={reduce ? undefined : { scale: 0.96 }}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--green)]/30 bg-[var(--green)]/10 px-2.5 text-[11px] font-black text-[var(--green)] transition-colors active:bg-[var(--green)]/15 ${FOCUS_RING}`}
        >
          <Icon name="checkCircle" size={13} />
          <span>همه حاضر</span>
        </motion.button>
      </div>

      {enrolled.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 px-3 py-6 text-center">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--surface-2)] text-[var(--label-3)]">
            <Icon name="person" size={18} />
          </span>
          <p className="m-0 text-[11.5px] font-bold leading-6 text-[var(--label-3)]">
            هنوز شاگردی برای این کلاس ثبت‌نام نشده است. ابتدا از بخش «جزئیات»، شاگردان را اضافه کنید.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-1.5">
            {counts.map(status => (
              <div
                key={status.value}
                className="flex flex-col items-center gap-0.5 rounded-xl border px-2 py-1.5"
                style={{
                  borderColor: `color-mix(in srgb, ${status.color} 28%, var(--sep))`,
                  background: `color-mix(in srgb, ${status.color} 8%, var(--surface-2))`,
                }}
              >
                <b className="text-[15px] font-black tabular-nums" style={{ color: status.color }}>
                  {fa(status.count)}
                </b>
                <span className="text-[10px] font-black text-[var(--label-3)]">{status.label}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-1.5">
            {enrolled.map((name, idx) => {
              const current = records[name] || 'present'
              const color = STATUS_COLORS[current]
              return (
                <motion.div
                  key={`${name}-${idx}`}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduce ? 0 : 0.2,
                    ease: EASE,
                    delay: reduce ? 0 : Math.min(idx, 10) * 0.025,
                  }}
                  className="flex flex-col gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]/50 p-2.5 min-[480px]:flex-row min-[480px]:items-center"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <span
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[12px] font-black transition-colors"
                      style={{
                        background: `color-mix(in srgb, ${color} 14%, transparent)`,
                        color,
                      }}
                      aria-hidden="true"
                    >
                      {name.charAt(0)}
                    </span>
                    <span className="truncate text-[12px] font-black text-[var(--label)]">{name}</span>
                  </div>

                  <div
                    className="grid grid-cols-3 gap-1 min-[480px]:w-[210px]"
                    role="group"
                    aria-label={`وضعیت ${name}`}
                  >
                    {STATUSES.map(status => {
                      const selected = current === status.value
                      return (
                        <motion.button
                          key={status.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setRecords(prev => ({ ...prev, [name]: status.value }))}
                          whileTap={reduce ? undefined : { scale: 0.94 }}
                          className={`inline-flex min-h-9 items-center justify-center rounded-lg border text-[10.5px] font-black transition-colors ${FOCUS_RING} ${
                            selected
                              ? ''
                              : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-3)] active:bg-[var(--surface-3)]'
                          }`}
                          style={
                            selected
                              ? {
                                  borderColor: `color-mix(in srgb, ${status.color} 45%, var(--sep))`,
                                  background: `color-mix(in srgb, ${status.color} 14%, transparent)`,
                                  color: status.color,
                                }
                              : undefined
                          }
                        >
                          {status.label}
                        </motion.button>
                      )
                    })}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </>
      )}

      <p className="m-0 flex items-start gap-1.5 rounded-xl bg-[var(--surface-2)] px-2.5 py-2 text-[10.5px] font-semibold leading-5 text-[var(--label-3)]">
        <Icon name="info" size={13} className="mt-0.5 shrink-0 text-[var(--amber)]" />
        <span>با ثبت قطعی، یک جلسه از ترم کسر و گزارش حضور در پرونده کلاس ذخیره می‌شود.</span>
      </p>
    </SheetShell>
  )
}