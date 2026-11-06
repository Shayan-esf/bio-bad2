import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import SheetShell from '@domains/coaching/components/ui/SheetShell.jsx'

const fa = toPersianDigits

const STATUSES = [
  { value: 'present', label: 'حاضر' },
  { value: 'late', label: 'تأخیر' },
  { value: 'absent', label: 'غایب' },
]

export default function AttendanceSheet({ attendanceClass, onSubmit, onClose }) {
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

  return (
    <SheetShell
      title={`ثبت حضور و غیاب: ${attendanceClass.title}`}
      subtitle={`جلسه ${fa((attendanceClass.completedSessions || 0) + 1)} از ${fa(attendanceClass.totalPlannedSessions || 12)}`}
      icon="checkCircle"
      onClose={onClose}
      footer={
        <>
          <Button variant="plain" onClick={onClose}>انصراف</Button>
          <Button variant="primary" icon="check" className="class-sheet__btn" onClick={submit}>
            ثبت قطعی حضور و کسر جلسه
          </Button>
        </>
      }
    >
      <div className="class-attendance__head">
        <span>لیست اعضای حاضر در جلسه:</span>
        <button type="button" onClick={markAllPresent} className="class-attendance__all">
          علامت‌گذاری همه به عنوان حاضر
        </button>
      </div>

      {enrolled.length === 0 ? (
        <p className="class-roster__empty">
          هنوز شاگردی برای این کلاس ثبت‌نام نشده است. ابتدا از بخش «جزئیات»، شاگردان را اضافه کنید.
        </p>
      ) : (
        <div className="class-attendance__list">
          {enrolled.map((name, idx) => {
            const current = records[name] || 'present'
            return (
              <div key={`${name}-${idx}`} className="class-attendance__row">
                <span className="class-roster__avatar" aria-hidden="true">{name.charAt(0)}</span>
                <span className="class-attendance__name">{name}</span>

                <div className="class-attendance__status" role="group" aria-label={`وضعیت ${name}`}>
                  {STATUSES.map(status => (
                    <button
                      key={status.value}
                      type="button"
                      aria-pressed={current === status.value}
                      onClick={() => setRecords(prev => ({ ...prev, [name]: status.value }))}
                      className={`class-attendance__pill${current === status.value ? ` is-${status.value}` : ''}`}
                    >
                      {status.label}
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <p className="class-attendance__hint">
        <Icon name="info" size={13} />
        <span>با ثبت قطعی، یک جلسه از ترم کسر و گزارش حضور در پرونده کلاس ذخیره می‌شود.</span>
      </p>
    </SheetShell>
  )
}