import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { confirmSheet } from '@app/sheets.jsx'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'
import MetricTile from '@domains/coaching/components/ui/MetricTile.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'

const fa = toPersianDigits
const EASE = [0.22, 1, 0.36, 1]
const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)]'
const LABEL =
  'mb-1.5 flex items-center gap-1.5 text-[11px] font-black text-[var(--label-3)]'

export default function ClassDetailsSheet({
  classDetails,
  traineesList = [],
  toast,
  onUpdateClass,
  onDeleteClass,
  onOpenAttendance,
  onCompleteSession,
  onClose,
}) {
  const reduce = useReducedMotion()
  const [cls, setCls] = useState(classDetails)
  const [selectedTraineeToEnroll, setSelectedTraineeToEnroll] = useState('')
  const [customStudentName, setCustomStudentName] = useState('')

  const capacity = Math.max(1, Number(cls.capacity) || 1)
  const enrolled = cls.enrolledTrainees || []
  const booked = Number(cls.booked) || enrolled.length
  const planned = Number(cls.totalPlannedSessions) || 12
  const completed = Number(cls.completedSessions) || 0
  const remaining = Math.max(0, planned - completed)
  const free = Math.max(0, capacity - booked)

  // Seeded classes still carry time/days/venue; new ones carry schedule/location.
  const schedule =
    cls.schedule ||
    [cls.time, Array.isArray(cls.days) ? cls.days.join('، ') : cls.days].filter(Boolean).join(' • ') ||
    'زمان ثبت نشده'
  const location = cls.location || cls.venue || 'مکان ثبت نشده'

  const patchClass = patch => {
    onUpdateClass(cls.id, patch)
    setCls(prev => ({ ...prev, ...patch }))
  }

  const enroll = () => {
    const name = (selectedTraineeToEnroll || customStudentName).trim()
    if (!name) {
      toast?.('لطفاً نام شاگرد را انتخاب یا وارد کنید.')
      return
    }
    if (enrolled.includes(name)) {
      toast?.(`شاگرد «${name}» قبلاً در این سانس ثبت‌نام کرده است.`)
      return
    }

    const next = [...enrolled, name]
    patchClass({
      enrolledTrainees: next,
      booked: next.length,
      status: next.length >= capacity ? 'full' : 'available',
    })
    setSelectedTraineeToEnroll('')
    setCustomStudentName('')
    toast?.(`«${name}» در سانس «${cls.title}» ثبت‌نام شد.`)
  }

  const remove = name => {
    const next = enrolled.filter(item => item !== name)
    patchClass({
      enrolledTrainees: next,
      booked: next.length,
      status: next.length >= capacity ? 'full' : 'available',
    })
    toast?.(`شاگرد «${name}» از این سانس حذف شد.`)
  }

  const completeSession = () => {
    onCompleteSession(cls.id)
    setCls(prev => ({ ...prev, completedSessions: (Number(prev.completedSessions) || 0) + 1 }))
  }

  const requestDelete = () => {
    confirmSheet({
      title: 'حذف سانس',
      message: `سانس «${cls.title}» و ثبت‌نام‌های آن حذف می‌شود. این کار قابل بازگشت نیست.`,
      confirmText: 'حذف سانس',
      cancelText: 'انصراف',
      danger: true,
      onConfirm: () => {
        onDeleteClass(cls.id)
        onClose()
      },
    })
  }

  return (
    <SheetShell
      title={cls.title}
      subtitle={`مربی دوره: ${cls.coachName || 'مربی ارشد'}`}
      icon="dumbbell"
      onClose={onClose}
      footer={
        <>
          <Button
            variant="tinted"
            icon="checkCircle"
            className="!text-[12.5px]"
            onClick={() => {
              onClose()
              onOpenAttendance(cls)
            }}
          >
            حضور و غیاب سانس
          </Button>
          <Button variant="primary" icon="plus" className="!text-[12.5px]" onClick={completeSession}>
            برگزاری یک جلسه
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-2">
        <MetricTile label="اشغال سالن" value={`${fa(booked)} از ${fa(capacity)}`} unit="نفر" />
        <MetricTile label="جلسات ترم" value={`${fa(completed)} از ${fa(planned)}`} />
        <MetricTile label="جلسات باقیمانده" value={fa(remaining)} unit="جلسه" />
        <MetricTile label="لیست انتظار" value={fa(cls.waitlistCount || 0)} unit="نفر" attention={!!cls.waitlistCount} />
      </div>

      <div className="flex flex-col gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]/60 p-2.5">
        <div className="flex items-start gap-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--amber)]/12 text-[var(--amber)]">
            <Icon name="clock" size={13} />
          </span>
          <div className="min-w-0">
            <span className="block text-[10px] font-black text-[var(--label-3)]">برنامه هفتگی</span>
            <span className="block break-words text-[11.5px] font-extrabold leading-5 text-[var(--label)]">
              {schedule}
            </span>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--surface-3)] text-[var(--label-2)]">
            <Icon name="pin" size={13} />
          </span>
          <div className="min-w-0">
            <span className="block text-[10px] font-black text-[var(--label-3)]">مکان برگزاری</span>
            <span className="block break-words text-[11.5px] font-extrabold leading-5 text-[var(--label)]">
              {location}
            </span>
          </div>
        </div>
      </div>

      <section className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="m-0 flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
            <Icon name="person" size={14} className="text-[var(--label-3)]" />
            <span>شاگردان ثبت‌نام‌شده ({fa(enrolled.length)} نفر)</span>
          </h3>
          <StatusPill tone={free === 0 ? 'rose' : booked / capacity >= 0.8 ? 'amber' : 'neutral'}>
            {free === 0 ? 'تکمیل ظرفیت' : `${fa(free)} جای خالی`}
          </StatusPill>
        </div>

        <div className="flex flex-col gap-2 rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 p-2.5">
          <span className="flex items-center gap-1.5 text-[11px] font-black text-[var(--label-2)]">
            <Icon name="plus" size={13} className="text-[var(--amber)]" />
            <span>ثبت‌نام شاگرد جدید در این سانس:</span>
          </span>

          <div className="grid gap-2 min-[420px]:grid-cols-2">
            {traineesList.length > 0 ? (
              <select
                value={selectedTraineeToEnroll}
                onChange={e => {
                  setSelectedTraineeToEnroll(e.target.value)
                  setCustomStudentName('')
                }}
                className="field min-w-0"
                aria-label="انتخاب شاگرد از پنل"
              >
                <option value="">— انتخاب از شاگردان پنل —</option>
                {traineesList.map(trainee => (
                  <option key={trainee.id} value={trainee.name}>
                    {trainee.name} ({trainee.membershipTier === 'private' ? 'VIP' : 'نیمه‌خصوصی'})
                  </option>
                ))}
              </select>
            ) : null}

            <input
              type="text"
              value={customStudentName}
              onChange={e => {
                setCustomStudentName(e.target.value)
                setSelectedTraineeToEnroll('')
              }}
              placeholder="یا نوشتن نام شاگرد جدید..."
              className="field min-w-0"
              aria-label="نام شاگرد جدید"
            />
          </div>

          <Button variant="tinted" icon="plus" className="min-h-11 w-full" onClick={enroll}>
            ثبت‌نام در سانس
          </Button>
        </div>

        {enrolled.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--sep)] px-3 py-5 text-center">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--surface-2)] text-[var(--label-3)]">
              <Icon name="person" size={18} />
            </span>
            <p className="m-0 text-[11.5px] font-bold text-[var(--label-3)]">
              هنوز شاگردی برای این سانس ثبت‌نام نشده است.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-1.5">
            {enrolled.map((name, idx) => (
              <motion.div
                key={`${name}-${idx}`}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduce ? 0 : 0.2,
                  ease: EASE,
                  delay: reduce ? 0 : Math.min(idx, 10) * 0.025,
                }}
                className="flex items-center gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]/50 p-2"
              >
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--surface-3)] text-[12px] font-black text-[var(--label-2)]"
                  aria-hidden="true"
                >
                  {name.charAt(0)}
                </span>
                <span className="min-w-0 flex-1 truncate text-[12px] font-black text-[var(--label)]">
                  {name}
                </span>
                <span className="hidden shrink-0 rounded-md bg-[var(--surface-3)] px-1.5 py-0.5 text-[9.5px] font-black text-[var(--label-3)] min-[420px]:inline">
                  عضو رسمی
                </span>
                <motion.button
                  type="button"
                  whileTap={reduce ? undefined : { scale: 0.9 }}
                  onClick={() => remove(name)}
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-lg text-[var(--label-3)] transition-colors hover:bg-[var(--red)]/10 hover:text-[var(--red)] ${FOCUS_RING}`}
                  aria-label={`حذف ${name} از این کلاس`}
                  title="حذف از این کلاس"
                >
                  <Icon name="trash" size={15} />
                </motion.button>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      <motion.button
        type="button"
        whileTap={reduce ? undefined : { scale: 0.99 }}
        onClick={requestDelete}
        className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--red)]/30 bg-[var(--red)]/5 px-3 text-[11px] font-black text-[var(--red)] transition-colors active:bg-[var(--red)]/10 ${FOCUS_RING}`}
      >
        <Icon name="trash" size={14} />
        <span>حذف این سانس</span>
      </motion.button>
    </SheetShell>
  )
}