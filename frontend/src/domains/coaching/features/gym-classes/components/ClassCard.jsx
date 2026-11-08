import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'

const fa = toPersianDigits
const EASE = [0.22, 1, 0.36, 1]
const SPRING = { type: 'spring', stiffness: 420, damping: 30 }
const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)]'

export default function ClassCard({ cls, onOpenDetails, onOpenAttendance, onCompleteSession }) {
  const reduce = useReducedMotion()
  const capacity = Math.max(1, Number(cls.capacity) || 1)
  const booked = Number(cls.booked) || 0
  const capacityPct = Math.min(100, Math.round((booked / capacity) * 100))
  const free = Math.max(0, capacity - booked)
  const isFull = free === 0
  const planned = Number(cls.totalPlannedSessions) || 12
  const completed = Number(cls.completedSessions) || 0
  const remainingSessions = Math.max(0, planned - completed)
  const isExpiringTerm = remainingSessions <= 2
  const enrolled = cls.enrolledTrainees || []
  const waitlist = Number(cls.waitlistCount) || 0
  const accent = isFull ? 'var(--red)' : capacityPct >= 80 ? 'var(--amber)' : 'var(--green)'

  // Seeded classes still carry time/days/venue; new ones carry schedule/location.
  const schedule =
    cls.schedule ||
    [cls.time, Array.isArray(cls.days) ? cls.days.join('، ') : cls.days].filter(Boolean).join(' • ') ||
    'زمان ثبت نشده'
  const location = cls.location || cls.venue || 'مکان ثبت نشده'

  return (
    <article
      className="class-card relative flex min-w-0 cursor-pointer flex-col gap-3 overflow-hidden rounded-[18px] border border-[var(--sep)] bg-[var(--surface)] p-3.5 shadow-[0_16px_34px_-30px_rgba(10,9,10,0.65)] transition-colors hover:border-[var(--label-3)] sm:p-4"
      onClick={() => onOpenDetails()}
    >
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[3px]"
        style={{ background: accent }}
      />

      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
            style={{
              background: `color-mix(in srgb, ${accent} 12%, transparent)`,
              color: accent,
            }}
          >
            <Icon name="dumbbell" size={16} />
          </span>
          <h3 className="class-card__title m-0 line-clamp-2 break-words text-[14px] font-black leading-6 text-[var(--label)]">
            {cls.title}
          </h3>
        </div>

        <StatusPill tone={isFull ? 'rose' : capacityPct >= 80 ? 'amber' : 'neutral'}>
          {isFull ? 'تکمیل ظرفیت' : `${fa(free)} جای خالی`}
        </StatusPill>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex min-w-0 items-center gap-1.5 rounded-xl bg-[var(--surface-2)]/70 px-2 py-1.5 text-[11px] font-bold text-[var(--label-2)]">
          <Icon name="clock" size={12} className="shrink-0 text-[var(--label-3)]" />
          <span className="truncate" title={schedule}>
            {schedule}
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-1.5 rounded-xl bg-[var(--surface-2)]/70 px-2 py-1.5 text-[11px] font-bold text-[var(--label-2)]">
          <Icon name="pin" size={12} className="shrink-0 text-[var(--label-3)]" />
          <span className="truncate" title={location}>
            {location}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] font-extrabold text-[var(--label-2)]">
          <Icon name="person" size={12} className="shrink-0 text-[var(--label-3)]" />
          <span className="truncate">{cls.coachName || 'مربی ارشد'}</span>
        </span>

        {enrolled.length > 0 && (
          <span className="flex shrink-0 items-center" aria-label={`${enrolled.length} شاگرد عضو`}>
            {enrolled.slice(0, 3).map((name, i) => (
              <motion.span
                key={i}
                initial={reduce ? false : { scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ ...SPRING, delay: reduce ? 0 : i * 0.04 }}
                className="-ms-1.5 grid h-6 w-6 place-items-center rounded-full border-2 border-[var(--surface)] bg-[var(--surface-3)] text-[9.5px] font-black text-[var(--label-2)] first:ms-0"
                title={name}
              >
                {name.charAt(0)}
              </motion.span>
            ))}
            {enrolled.length > 3 && (
              <span className="-ms-1.5 grid h-6 w-6 place-items-center rounded-full border-2 border-[var(--surface)] bg-[var(--surface-3)] text-[9.5px] font-black text-[var(--label-3)]">
                +{fa(enrolled.length - 3)}
              </span>
            )}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]/60 p-2.5">
        <div className="flex items-baseline justify-between gap-2 text-[11px] font-bold text-[var(--label-3)]">
          <span>اشغال ظرفیت سالن</span>
          <b className="text-[12px] font-black text-[var(--label)]">
            {fa(booked)} از {fa(capacity)} نفر
          </b>
        </div>
        <div
          className={`coach-meter${isFull ? ' is-danger' : ''}`}
          role="progressbar"
          aria-label="درصد اشغال ظرفیت سالن"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={capacityPct}
        >
          <motion.span
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${capacityPct}%` }}
            transition={{ duration: reduce ? 0 : 0.7, ease: EASE }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold text-[var(--label-3)]">
        <span>
          پیشرفت ترم:{' '}
          <b className="font-black text-[var(--label-2)]">
            {fa(completed)} از {fa(planned)} جلسه
          </b>
        </span>
        {isExpiringTerm && (
          <span className="rounded-md border border-[var(--amber)]/30 bg-[var(--amber)]/10 px-1.5 py-0.5 text-[9.5px] font-black text-[var(--amber)]">
            {fa(remainingSessions)} جلسه مانده
          </span>
        )}
        {waitlist > 0 && <StatusPill tone="amber">{fa(waitlist)} رزرو</StatusPill>}
      </div>

      <div className="mt-auto grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_44px] gap-1.5">
        <Button
          variant="tinted"
          icon="checkCircle"
          className="!min-h-11 !gap-1.5 !px-2 !text-[11.5px]"
          onClick={e => {
            e.stopPropagation()
            onOpenAttendance()
          }}
        >
          حضور و غیاب
        </Button>

        <Button
          variant="primary"
          icon="plus"
          className="!min-h-11 !gap-1.5 !px-2 !text-[11.5px]"
          title="برگزاری و کسر یک جلسه امروز"
          onClick={e => {
            e.stopPropagation()
            onCompleteSession()
          }}
        >
          برگزاری
        </Button>

        <motion.button
          type="button"
          whileTap={reduce ? undefined : { scale: 0.9 }}
          className={`grid h-11 w-11 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:bg-[var(--surface-3)] ${FOCUS_RING}`}
          aria-label="جزئیات و اعضا"
          onClick={e => {
            e.stopPropagation()
            onOpenDetails()
          }}
        >
          <Icon name="chevronLeft" size={16} />
        </motion.button>
      </div>
    </article>
  )
}

