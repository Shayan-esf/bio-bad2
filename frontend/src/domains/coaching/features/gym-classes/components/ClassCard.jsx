import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'

const fa = toPersianDigits

export default function ClassCard({ cls, onOpenDetails, onOpenAttendance, onCompleteSession }) {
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

  // Seeded classes still carry time/days/venue; new ones carry schedule/location.
  const schedule =
    cls.schedule ||
    [cls.time, Array.isArray(cls.days) ? cls.days.join('، ') : cls.days].filter(Boolean).join(' • ') ||
    'زمان ثبت نشده'
  const location = cls.location || cls.venue || 'مکان ثبت نشده'

  return (
    <article className="class-card" onClick={() => onOpenDetails()}>
      <div className="class-card__top">
        <h3 className="class-card__title">{cls.title}</h3>
        <StatusPill tone={isFull ? 'rose' : capacityPct >= 80 ? 'amber' : 'neutral'}>
          {isFull ? 'تکمیل ظرفیت' : `${fa(free)} جای خالی`}
        </StatusPill>
      </div>

      <div className="class-card__meta">
        <Icon name="clock" size={12} />
        <span title={schedule}>{schedule}</span>
        <Icon name="pin" size={12} />
        <span title={location}>{location}</span>
      </div>

      <div className="class-card__coach">
        <span className="class-card__coach-name">
          <Icon name="person" size={12} />
          <span>{cls.coachName || 'مربی ارشد'}</span>
        </span>

        {enrolled.length > 0 && (
          <span className="class-card__avatars" aria-label={`${enrolled.length} شاگرد عضو`}>
            {enrolled.slice(0, 3).map((name, i) => (
              <span key={i} className="class-card__avatar" title={name}>
                {name.charAt(0)}
              </span>
            ))}
            {enrolled.length > 3 && (
              <span className="class-card__avatar class-card__avatar--more">
                +{fa(enrolled.length - 3)}
              </span>
            )}
          </span>
        )}
      </div>

      <div className="class-card__stats">
        <div className="class-card__stat-line">
          <span>اشغال ظرفیت سالن</span>
          <b>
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
          <span style={{ width: `${capacityPct}%` }} />
        </div>
      </div>

      <div className="class-card__term">
        <span>
          پیشرفت ترم: <b>{fa(completed)} از {fa(planned)} جلسه</b>
        </span>
        {isExpiringTerm && <span className="class-card__tag">{fa(remainingSessions)} جلسه مانده</span>}
        {waitlist > 0 && <StatusPill tone="amber">{fa(waitlist)} رزرو</StatusPill>}
      </div>

      <div className="class-card__actions">
        <Button
          variant="tinted"
          icon="checkCircle"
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
          title="برگزاری و کسر یک جلسه امروز"
          onClick={e => {
            e.stopPropagation()
            onCompleteSession()
          }}
        >
          برگزاری
        </Button>

        <button
          type="button"
          className="class-card__details"
          aria-label="جزئیات و اعضا"
          onClick={e => {
            e.stopPropagation()
            onOpenDetails()
          }}
        >
          <Icon name="chevronLeft" size={16} />
        </button>
      </div>
    </article>
  )
}
