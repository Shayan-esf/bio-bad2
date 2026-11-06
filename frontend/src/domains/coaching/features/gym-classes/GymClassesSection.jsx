import { useMemo, useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button, SearchField } from '@shared/ui/controls.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import {
  ensureTrainerState,
  addClass,
  updateClass,
  deleteClass,
  saveAttendance,
} from '../../lib/trainer/trainer.js'
import MetricTile from '@domains/coaching/components/ui/MetricTile.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import ClassCard from './components/ClassCard.jsx'
import ClassDetailsSheet from './components/ClassDetailsSheet.jsx'
import AddClassSheet from './components/AddClassSheet.jsx'
import AttendanceSheet from './components/AttendanceSheet.jsx'

const fa = toPersianDigits

const FILTERS = [
  { id: 'all', label: 'همه کلاس‌ها' },
  { id: 'available', label: 'جای خالی' },
  { id: 'full', label: 'تکمیل ظرفیت' },
  { id: 'near_expiry', label: 'پایان ترم' },
]

export default function GymClassesSection({
  gymClasses: propClasses = [],
  traineesList = [],
  onAddClass,
  onUpdateClass,
  onDeleteClass,
  onClassSessionComplete,
  onSaveAttendance,
}) {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const classesList = propClasses.length > 0 ? propClasses : []

  // Metrics summary
  const totalCapacity = classesList.reduce((acc, c) => acc + (Number(c.capacity) || 0), 0)
  const totalBooked = classesList.reduce((acc, c) => acc + (Number(c.booked) || 0), 0)
  const totalWaitlist = classesList.reduce((acc, c) => acc + (Number(c.waitlistCount) || 0), 0)

  // Filtered classes
  const filteredClasses = useMemo(() => {
    return classesList.filter(cls => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        const matchesTitle = cls.title?.toLowerCase().includes(q)
        const matchesCoach = cls.coachName?.toLowerCase().includes(q)
        const matchesLocation = (cls.location || cls.venue)?.toLowerCase().includes(q)
        if (!matchesTitle && !matchesCoach && !matchesLocation) return false
      }

      // Status filter
      const isFull = (cls.booked || 0) >= (cls.capacity || 1)
      const remainingSessions = Math.max(0, (cls.totalPlannedSessions || 12) - (cls.completedSessions || 0))
      const isNearExpiry = remainingSessions <= 2

      if (statusFilter === 'available' && isFull) return false
      if (statusFilter === 'full' && !isFull) return false
      if (statusFilter === 'near_expiry' && !isNearExpiry) return false

      return true
    })
  }, [classesList, searchQuery, statusFilter])

  const hasFilters = statusFilter !== 'all' || !!searchQuery

  const clearFilters = () => {
    setSearchQuery('')
    setStatusFilter('all')
  }

  const createClass = newClass => {
    if (onAddClass) {
      onAddClass(newClass)
      return
    }
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      addClass(draft, newClass)
    })
    toast(`کلاس «${newClass.title}» ایجاد و در سیستم ثبت شد.`)
  }

  const updateClassRecord = (classId, patch) => {
    if (onUpdateClass) {
      onUpdateClass(classId, patch)
      return
    }
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      updateClass(draft, classId, patch)
    })
  }

  const deleteClassRecord = classId => {
    if (onDeleteClass) {
      onDeleteClass(classId)
      return
    }
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      deleteClass(draft, classId)
    })
    toast('کلاس با موفقیت از سیستم حذف شد.')
  }

  const completeSession = classId => {
    if (onClassSessionComplete) {
      onClassSessionComplete(classId)
      return
    }
    useStore.getState().update(draft => {
      ensureTrainerState(draft)
      const target = draft.trainer.classes.find(c => c.id === classId)
      if (target) {
        target.completedSessions = (target.completedSessions || 0) + 1
        toast(`جلسه کلاس «${target.title}» با موفقیت برگزار و ثبت شد.`)
      }
    })
  }

  const submitAttendance = (classId, records) => {
    if (onSaveAttendance) {
      onSaveAttendance(classId, records)
    } else {
      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        saveAttendance(draft, classId, records)
      })
    }
    completeSession(classId)
  }

  const openAttendance = cls =>
    openSheet(
      close => (
        <AttendanceSheet
          attendanceClass={cls}
          onSubmit={submitAttendance}
          onClose={close}
        />
      ),
      { kind: 'sheet' }
    )

  const openDetails = cls =>
    openSheet(
      close => (
        <ClassDetailsSheet
          classDetails={cls}
          traineesList={traineesList}
          toast={toast}
          onUpdateClass={updateClassRecord}
          onDeleteClass={deleteClassRecord}
          onOpenAttendance={openAttendance}
          onCompleteSession={completeSession}
          onClose={close}
        />
      ),
      { kind: 'sheet' }
    )

  const openAddClass = () =>
    openSheet(
      close => <AddClassSheet onCreate={createClass} onClose={close} />,
      { kind: 'sheet' }
    )

  return (
    <div className="space-y-4 mb-6 font-sans text-start">
      <section className="class-head">
        <div className="class-head__row">
          <span className="class-head__icon" aria-hidden="true">
            <Icon name="dumbbell" size={18} />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="class-head__title">مدیریت سانس‌ها و کلاس‌های گروهی</h2>
              <StatusPill>{fa(classesList.length)} کلاس فعال</StatusPill>
            </div>
            <p className="class-head__sub">
              پایش ظرفیت سالن، ثبت حضور و غیاب و کسر هوشمند جلسات ترم
            </p>
          </div>

          <Button
            variant="primary"
            icon="plus"
            className="class-head__create"
            onClick={openAddClass}
          >
            تعریف سانس جدید
          </Button>
        </div>

        <div className="class-head__stats">
          <MetricTile
            label="اشغال سالن"
            value={`${fa(totalBooked)} از ${fa(totalCapacity)}`}
            unit="نفر"
          />
          <MetricTile
            label="لیست انتظار"
            value={fa(totalWaitlist)}
            unit="نفر"
            attention={totalWaitlist > 0}
          />
        </div>

        <div className="class-filters">
          <SearchField
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery('')}
            placeholder="جستجو نام کلاس، مربی یا سالن..."
            aria-label="جستجوی کلاس"
          />

          <div className="dossier-nav">
            <div className="dossier-rail" role="group" aria-label="فیلتر کلاس‌ها">
              {FILTERS.map(filter => (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={statusFilter === filter.id}
                  onClick={() => setStatusFilter(filter.id)}
                  className={`dossier-chip${statusFilter === filter.id ? ' is-active' : ''}`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {filteredClasses.length === 0 ? (
        <div className="empty class-empty">
          <div className="ico">
            <Icon name="dumbbell" />
          </div>
          {classesList.length === 0 ? (
            <>
              <p>هنوز سانسی برای باشگاه تعریف نشده است.</p>
              <Button variant="primary" icon="plus" onClick={openAddClass}>
                تعریف اولین سانس
              </Button>
            </>
          ) : (
            <>
              <p>کلاسی با این مشخصات پیدا نشد.</p>
              {hasFilters && (
                <Button variant="tinted" icon="reset" onClick={clearFilters}>
                  پاک کردن فیلترها
                </Button>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {filteredClasses.map(cls => (
            <ClassCard
              key={cls.id}
              cls={cls}
              onOpenDetails={() => openDetails(cls)}
              onOpenAttendance={() => openAttendance(cls)}
              onCompleteSession={() => completeSession(cls.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
