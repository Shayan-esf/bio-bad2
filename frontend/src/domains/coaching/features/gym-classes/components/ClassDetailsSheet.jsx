import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { confirmSheet } from '@app/sheets.jsx'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'
import MetricTile from '@domains/coaching/components/ui/MetricTile.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'

const fa = toPersianDigits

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
            className="class-sheet__btn"
            onClick={() => {
              onClose()
              onOpenAttendance(cls)
            }}
          >
            حضور و غیاب سانس
          </Button>
          <Button variant="primary" icon="plus" className="class-sheet__btn" onClick={completeSession}>
            برگزاری یک جلسه
          </Button>
        </>
      }
    >
      <div className="dossier-tiles dossier-tiles--2">
        <MetricTile label="اشغال سالن" value={`${fa(booked)} از ${fa(capacity)}`} unit="نفر" />
        <MetricTile label="جلسات ترم" value={`${fa(completed)} از ${fa(planned)}`} />
        <MetricTile label="جلسات باقیمانده" value={fa(remaining)} unit="جلسه" />
        <MetricTile label="لیست انتظار" value={fa(cls.waitlistCount || 0)} unit="نفر" attention={!!cls.waitlistCount} />
      </div>

      <div className="class-details__meta">
        <div>
          <Icon name="clock" size={14} className="text-[var(--amber)]" />
          <span className="class-details__meta-label">برنامه هفتگی:</span>
          <span className="class-details__meta-value">{schedule}</span>
        </div>
        <div>
          <Icon name="pin" size={14} className="text-[var(--label-3)]" />
          <span className="class-details__meta-label">مکان برگزاری:</span>
          <span className="class-details__meta-value">{location}</span>
        </div>
      </div>

      <section className="class-roster">
        <div className="class-roster__head">
          <h3 className="class-roster__title">
            <Icon name="person" size={14} className="text-[var(--label-3)]" />
            شاگردان ثبت‌نام‌شده ({fa(enrolled.length)} نفر)
          </h3>
          <StatusPill tone={free === 0 ? 'rose' : 'neutral'}>
            {free === 0 ? 'تکمیل ظرفیت' : `${fa(free)} جای خالی`}
          </StatusPill>
        </div>

        <div className="class-enroll">
          <span className="class-form__label">ثبت‌نام شاگرد جدید در این سانس:</span>

          <div className="class-form__grid">
            {traineesList.length > 0 ? (
              <select
                value={selectedTraineeToEnroll}
                onChange={e => {
                  setSelectedTraineeToEnroll(e.target.value)
                  setCustomStudentName('')
                }}
                className="field class-form__select"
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
              className="field"
              aria-label="نام شاگرد جدید"
            />
          </div>

          <Button variant="tinted" icon="plus" className="class-enroll__submit" onClick={enroll}>
            ثبت‌نام در سانس
          </Button>
        </div>

        {enrolled.length === 0 ? (
          <p className="class-roster__empty">هنوز شاگردی برای این سانس ثبت‌نام نشده است.</p>
        ) : (
          <div className="class-roster__list">
            {enrolled.map((name, idx) => (
              <div key={`${name}-${idx}`} className="class-roster__row">
                <span className="class-roster__avatar" aria-hidden="true">{name.charAt(0)}</span>
                <span className="class-roster__name">{name}</span>
                <span className="class-roster__tag">عضو رسمی</span>
                <button
                  type="button"
                  onClick={() => remove(name)}
                  className="class-roster__remove"
                  aria-label={`حذف ${name} از این کلاس`}
                  title="حذف از این کلاس"
                >
                  <Icon name="trash" size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <button type="button" onClick={requestDelete} className="class-delete">
        <Icon name="trash" size={14} />
        <span>حذف این سانس</span>
      </button>
    </SheetShell>
  )
}