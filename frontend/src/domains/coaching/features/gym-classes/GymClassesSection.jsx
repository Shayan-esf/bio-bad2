import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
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
const EASE = [0.22, 1, 0.36, 1]
const SPRING = { type: 'spring', stiffness: 420, damping: 30 }
const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)]'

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
  const reduce = useReducedMotion()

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

  const counts = useMemo(() => {
    const full = classesList.filter(c => (Number(c.booked) || 0) >= (Number(c.capacity) || 1)).length
    const nearExpiry = classesList.filter(
      c => Math.max(0, (Number(c.totalPlannedSessions) || 12) - (Number(c.completedSessions) || 0)) <= 2
    ).length
    return {
      all: classesList.length,
      available: classesList.length - full,
      full,
      near_expiry: nearExpiry,
    }
  }, [classesList])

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
    <div className="mb-6 flex flex-col gap-3.5 font-sans text-start">
      <section className="relative overflow-hidden rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5 shadow-[0_16px_34px_-30px_rgba(10,9,10,0.65)] sm:p-4">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -end-10 -top-16 h-36 w-36 rounded-full bg-[var(--amber)]/10 blur-2xl"
        />

        <div className="relative flex flex-wrap items-start gap-2.5">
          <motion.span
            aria-hidden="true"
            initial={reduce ? false : { scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={SPRING}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--amber)]/10 text-[var(--amber)]"
          >
            <Icon name="dumbbell" size={18} />
          </motion.span>

          <div className="min-w-0 flex-1 basis-[200px]">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="m-0 text-[15px] font-black leading-6 text-[var(--label)]">
                مدیریت سانس‌ها و کلاس‌های گروهی
              </h2>
              <StatusPill>{fa(classesList.length)} کلاس فعال</StatusPill>
            </div>
            <p className="m-0 mt-1 text-[11.5px] font-semibold leading-5 text-[var(--label-3)]">
              پایش ظرفیت سالن، ثبت حضور و غیاب و کسر هوشمند جلسات ترم
            </p>
          </div>

          <Button
            variant="primary"
            icon="plus"
            className="min-h-11 w-full min-[520px]:w-auto min-[520px]:self-center"
            onClick={openAddClass}
          >
            تعریف سانس جدید
          </Button>
        </div>

        <div className="relative mt-3 grid grid-cols-2 gap-2">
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

        <div className="relative mt-3 flex flex-col gap-2">
          <SearchField
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery('')}
            placeholder="جستجو نام کلاس، مربی یا سالن..."
            aria-label="جستجوی کلاس"
          />

          <div className="dossier-rail -mx-0.5 gap-1.5 px-0.5 py-0.5" role="group" aria-label="فیلتر کلاس‌ها">
            {FILTERS.map(filter => {
              const active = statusFilter === filter.id
              return (
                <motion.button
                  key={filter.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(filter.id)}
                  whileTap={reduce ? undefined : { scale: 0.96 }}
                  className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-[11.5px] font-black transition-colors ${FOCUS_RING} ${
                    active
                      ? 'border-[var(--amber)] bg-[var(--amber)]/10 text-[var(--label)]'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] active:bg-[var(--surface-3)]'
                  }`}
                >
                  <span>{filter.label}</span>
                  <span
                    className={`min-w-5 rounded-md px-1 text-center text-[10px] font-black tabular-nums ${
                      active
                        ? 'bg-[var(--amber)]/20 text-[var(--amber)]'
                        : 'bg-[var(--surface-3)] text-[var(--label-3)]'
                    }`}
                  >
                    {fa(counts[filter.id])}
                  </span>
                </motion.button>
              )
            })}
          </div>
        </div>
      </section>

      {filteredClasses.length === 0 ? (
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
          className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface)]/60 px-4 py-8 text-center"
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)]">
            <Icon name="dumbbell" size={22} />
          </span>

          {classesList.length === 0 ? (
            <>
              <p className="m-0 text-[12px] font-bold text-[var(--label-2)]">
                هنوز سانسی برای باشگاه تعریف نشده است.
              </p>
              <Button variant="primary" icon="plus" className="min-h-11" onClick={openAddClass}>
                تعریف اولین سانس
              </Button>
            </>
          ) : (
            <>
              <p className="m-0 text-[12px] font-bold text-[var(--label-2)]">
                کلاسی با این مشخصات پیدا نشد.
              </p>
              {hasFilters && (
                <Button variant="tinted" icon="reset" className="min-h-11" onClick={clearFilters}>
                  پاک کردن فیلترها
                </Button>
              )}
            </>
          )}
        </motion.div>
      ) : (
        <>
          {filteredClasses.length !== classesList.length && (
            <div className="flex items-center justify-between gap-2 px-1 text-[11px] font-bold text-[var(--label-3)]">
              <span>
                {fa(filteredClasses.length)} سانس از {fa(classesList.length)} سانس
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className={`inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-[11px] font-black text-[var(--amber)] transition-colors hover:bg-[var(--amber)]/10 ${FOCUS_RING}`}
              >
                <Icon name="reset" size={12} />
                <span>پاک کردن فیلترها</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 sm:gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredClasses.map((cls, idx) => (
              <motion.div
                key={cls.id}
                initial={reduce ? false : { opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: reduce ? 0 : 0.26,
                  ease: EASE,
                  delay: reduce ? 0 : Math.min(idx, 8) * 0.04,
                }}
                className="min-w-0"
              >
                <ClassCard
                  cls={cls}
                  onOpenDetails={() => openDetails(cls)}
                  onOpenAttendance={() => openAttendance(cls)}
                  onCompleteSession={() => completeSession(cls.id)}
                />
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
