import { useState, useMemo } from 'react'
import { AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import {
  ensureTrainerState,
  addClass,
  updateClass,
  deleteClass,
  saveAttendance,
} from '../../lib/trainer/trainer.js'
import ClassCard from './components/ClassCard.jsx'
import ClassDetailsModal from './components/ClassDetailsModal.jsx'
import AddClassModal from './components/AddClassModal.jsx'
import AttendanceModal from './components/AttendanceModal.jsx'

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

  // Modals state
  const [selectedClassForDetails, setSelectedClassForDetails] = useState(null)
  const [selectedClassForAttendance, setSelectedClassForAttendance] = useState(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Filters & search state
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'available' | 'full' | 'near_expiry'

  // Add Class Form State
  const [newTitle, setNewTitle] = useState('')
  const [newCoachName, setNewCoachName] = useState('استاد شایان')
  const [newSchedule, setNewSchedule] = useState('روزهای زوج • ۱۸:۳۰ الی ۲۰:۰۰')
  const [newLocation, setNewLocation] = useState('سالن شماره ۱ فیتنس')
  const [newCapacity, setNewCapacity] = useState(12)
  const [newPlannedSessions, setNewPlannedSessions] = useState(12)

  // Details Modal Quick Enroll Trainee State
  const [selectedTraineeToEnroll, setSelectedTraineeToEnroll] = useState('')
  const [customStudentName, setCustomStudentName] = useState('')

  // Attendance Checklist State: { [studentName]: 'present' | 'absent' | 'late' }
  const [attendanceRecords, setAttendanceRecords] = useState({})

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
        const matchesLocation = cls.location?.toLowerCase().includes(q)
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

  // Apply Quick Preset in Add Class Form
  const handleSelectPreset = preset => {
    setNewTitle(preset.title)
    setNewLocation(preset.location)
    setNewSchedule(preset.schedule)
    setNewCapacity(preset.capacity)
    setNewPlannedSessions(preset.totalPlannedSessions)
  }

  // Create & Save New Class
  const handleCreateClass = e => {
    e?.preventDefault()
    if (!newTitle.trim()) {
      toast('لطفاً عنوان کلاس را وارد کنید.')
      return
    }

    const createdClass = {
      id: `cls_${Date.now()}`,
      title: newTitle.trim(),
      coachName: newCoachName.trim() || 'مربی ارشد',
      schedule: newSchedule.trim() || 'روزهای زوج • ۱۸:۳۰ الی ۲۰:۰۰',
      location: newLocation.trim() || 'سالن شماره ۱',
      capacity: Number(newCapacity) || 12,
      booked: 0,
      waitlistCount: 0,
      totalPlannedSessions: Number(newPlannedSessions) || 12,
      completedSessions: 0,
      status: 'available',
      enrolledTrainees: [],
      createdAt: new Date().toISOString(),
    }

    if (onAddClass) {
      onAddClass(createdClass)
    } else {
      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        addClass(draft, createdClass)
      })
      toast(`کلاس «${createdClass.title}» ایجاد و در سیستم ثبت شد.`)
    }

    // Reset Form & Close Modal
    setNewTitle('')
    setNewLocation('سالن شماره ۱ فیتنس')
    setNewSchedule('روزهای زوج • ۱۸:۳۰ الی ۲۰:۰۰')
    setNewCapacity(12)
    setNewPlannedSessions(12)
    setIsAddModalOpen(false)
  }

  // Complete a Session for a Class
  const handleCompleteSession = classId => {
    if (onClassSessionComplete) {
      onClassSessionComplete(classId)
    } else {
      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        const target = draft.trainer.classes.find(c => c.id === classId)
        if (target) {
          target.completedSessions = (target.completedSessions || 0) + 1
          toast(`جلسه کلاس «${target.title}» با موفقیت برگزار و ثبت شد.`)
        }
      })
    }

    // Update details modal if open
    if (selectedClassForDetails?.id === classId) {
      setSelectedClassForDetails(prev => ({
        ...prev,
        completedSessions: (prev.completedSessions || 0) + 1,
      }))
    }
  }

  // Enroll Trainee into a Class
  const handleEnrollTrainee = () => {
    if (!selectedClassForDetails) return
    const candidateName = selectedTraineeToEnroll || customStudentName.trim()
    if (!candidateName) {
      toast('لطفاً نام شاگرد را انتخاب یا وارد کنید.')
      return
    }

    const existingEnrolled = selectedClassForDetails.enrolledTrainees || []
    if (existingEnrolled.includes(candidateName)) {
      toast(`شاگرد «${candidateName}» قبلاً در این سانس ثبت‌نام کرده است.`)
      return
    }

    const updatedEnrolled = [...existingEnrolled, candidateName]
    const updatedBooked = updatedEnrolled.length

    const patch = {
      enrolledTrainees: updatedEnrolled,
      booked: updatedBooked,
      status: updatedBooked >= selectedClassForDetails.capacity ? 'full' : 'available',
    }

    if (onUpdateClass) {
      onUpdateClass(selectedClassForDetails.id, patch)
    } else {
      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        updateClass(draft, selectedClassForDetails.id, patch)
      })
    }

    setSelectedClassForDetails(prev => ({
      ...prev,
      ...patch,
    }))

    setSelectedTraineeToEnroll('')
    setCustomStudentName('')
    toast(`«${candidateName}» در سانس «${selectedClassForDetails.title}» ثبت‌نام شد.`)
  }

  // Remove Trainee from a Class
  const handleRemoveTrainee = traineeName => {
    if (!selectedClassForDetails) return

    const existingEnrolled = selectedClassForDetails.enrolledTrainees || []
    const updatedEnrolled = existingEnrolled.filter(name => name !== traineeName)
    const updatedBooked = updatedEnrolled.length

    const patch = {
      enrolledTrainees: updatedEnrolled,
      booked: updatedBooked,
      status: updatedBooked >= selectedClassForDetails.capacity ? 'full' : 'available',
    }

    if (onUpdateClass) {
      onUpdateClass(selectedClassForDetails.id, patch)
    } else {
      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        updateClass(draft, selectedClassForDetails.id, patch)
      })
    }

    setSelectedClassForDetails(prev => ({
      ...prev,
      ...patch,
    }))

    toast(`شاگرد «${traineeName}» از این سانس حذف شد.`)
  }

  // Delete a Class
  const handleDeleteClass = classId => {
    if (window.confirm('آیا از حذف این سانس و کلاس اطمینان دارید؟')) {
      if (onDeleteClass) {
        onDeleteClass(classId)
      } else {
        useStore.getState().update(draft => {
          ensureTrainerState(draft)
          deleteClass(draft, classId)
        })
        toast('کلاس با موفقیت از سیستم حذف شد.')
      }
      setSelectedClassForDetails(null)
    }
  }

  // Open Attendance Modal for a Class
  const handleOpenAttendance = cls => {
    setSelectedClassForAttendance(cls)
    const enrolled = cls.enrolledTrainees || []
    const initialMap = {}
    enrolled.forEach(name => {
      initialMap[name] = 'present'
    })
    setAttendanceRecords(initialMap)
  }

  // Mark all enrolled as present
  const handleMarkAllPresent = () => {
    if (!selectedClassForAttendance) return
    const enrolled = selectedClassForAttendance.enrolledTrainees || []
    const updated = {}
    enrolled.forEach(name => {
      updated[name] = 'present'
    })
    setAttendanceRecords(updated)
    toast('همه اعضای کلاس به عنوان حاضر علامت‌گذاری شدند.')
  }

  // Submit Class Attendance
  const handleSubmitAttendance = () => {
    if (!selectedClassForAttendance) return

    if (onSaveAttendance) {
      onSaveAttendance(selectedClassForAttendance.id, attendanceRecords)
    } else {
      useStore.getState().update(draft => {
        ensureTrainerState(draft)
        saveAttendance(draft, selectedClassForAttendance.id, attendanceRecords)
      })
    }

    // Also increment completed session
    handleCompleteSession(selectedClassForAttendance.id)
    setSelectedClassForAttendance(null)
  }

  return (
    <div className="space-y-3.5 sm:space-y-4 mb-6 font-sans text-start select-text">
      {/* 1. Section Header Card */}
      <div className="p-3.5 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/20">
              <Icon name="dumbbell" size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xs sm:text-base font-black text-[var(--label)] m-0 truncate">
                  مدیریت سانس‌ها و کلاس‌های گروهی باشگاه
                </h2>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20 shrink-0">
                  {toPersianDigits(classesList.length)} کلاس فعال
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[var(--label-3)] m-0 mt-0.5 truncate">
                پایش بلادرنگ ظرفیت سالن، ثبت حضور و غیاب، و کسر هوشمند جلسات دوره
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Quick stats pills */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold text-[var(--label-2)]">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>اشغال سالن:</span>
              <span className="font-mono text-[var(--label)]">
                {toPersianDigits(totalBooked)} / {toPersianDigits(totalCapacity)}
              </span>
            </div>

            {totalWaitlist > 0 && (
              <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-600 dark:text-amber-400">
                <Icon name="clock" size={13} />
                <span>{toPersianDigits(totalWaitlist)} نفر در رزرو</span>
              </div>
            )}

            {/* Add Class Button */}
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-black bg-blue-600 hover:bg-blue-500 text-white shadow-xs cursor-pointer transition-all active:scale-95 shrink-0"
            >
              <Icon name="plus" size={14} />
              <span>تعریف سانس جدید</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2 border-t border-[var(--sep)]">
          {/* Search Box */}
          <div className="relative flex-1 sm:max-w-xs">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجو در نام کلاس، مربی یا سالن..."
              className="w-full ps-8 pe-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] placeholder:text-[var(--label-3)] focus:outline-none focus:border-blue-500 transition-colors"
            />
            <Icon
              name="magnifier"
              size={13}
              className="absolute start-2.5 top-1/2 -translate-y-1/2 text-[var(--label-3)] pointer-events-none"
            />
          </div>

          {/* Status Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
            {[
              { id: 'all', label: 'همه کلاس‌ها' },
              { id: 'available', label: 'دارای جای خالی' },
              { id: 'full', label: 'تکمیل ظرفیت' },
              { id: 'near_expiry', label: 'پایان ترم نزدیک' },
            ].map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold shrink-0 transition-all cursor-pointer ${
                  statusFilter === f.id
                    ? 'bg-[var(--surface-2)] text-[var(--label)] border border-blue-500/50 shadow-2xs'
                    : 'text-[var(--label-3)] hover:text-[var(--label)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Classes Grid */}
      {filteredClasses.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] text-center space-y-2">
          <Icon name="dumbbell" size={28} className="mx-auto text-[var(--label-3)] opacity-40" />
          <p className="text-xs font-bold text-[var(--label-2)] m-0">
            کلاسی با این مشخصات یافت نشد.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('')
              setStatusFilter('all')
            }}
            className="text-xs text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer"
          >
            پاک کردن فیلترها
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {filteredClasses.map(cls => (
            <ClassCard
              key={cls.id}
              cls={cls}
              onOpenDetails={() => setSelectedClassForDetails(cls)}
              onOpenAttendance={() => handleOpenAttendance(cls)}
              onCompleteSession={() => handleCompleteSession(cls.id)}
            />
          ))}
        </div>
      )}

      {/* 3. Class Details Modal (صفحه جزئیات و مدیریت کلاس) */}
      <AnimatePresence>
        {selectedClassForDetails && (
          <ClassDetailsModal
            classDetails={selectedClassForDetails}
            onClose={() => setSelectedClassForDetails(null)}
            traineesList={traineesList}
            selectedTraineeToEnroll={selectedTraineeToEnroll}
            setSelectedTraineeToEnroll={setSelectedTraineeToEnroll}
            customStudentName={customStudentName}
            setCustomStudentName={setCustomStudentName}
            handleEnrollTrainee={handleEnrollTrainee}
            handleRemoveTrainee={handleRemoveTrainee}
            handleDeleteClass={handleDeleteClass}
            handleOpenAttendance={handleOpenAttendance}
            handleCompleteSession={handleCompleteSession}
          />
        )}
      </AnimatePresence>

      {/* 4. Add Class Modal (فرم تعریف کلاس جدید) */}
      <AnimatePresence>
        {isAddModalOpen && (
          <AddClassModal
            onClose={() => setIsAddModalOpen(false)}
            handleCreateClass={handleCreateClass}
            handleSelectPreset={handleSelectPreset}
            newTitle={newTitle}
            setNewTitle={setNewTitle}
            newCoachName={newCoachName}
            setNewCoachName={setNewCoachName}
            newSchedule={newSchedule}
            setNewSchedule={setNewSchedule}
            newLocation={newLocation}
            setNewLocation={setNewLocation}
            newCapacity={newCapacity}
            setNewCapacity={setNewCapacity}
            newPlannedSessions={newPlannedSessions}
            setNewPlannedSessions={setNewPlannedSessions}
          />
        )}
      </AnimatePresence>

      {/* 5. Class Attendance Checklist Modal */}
      <AnimatePresence>
        {selectedClassForAttendance && (
          <AttendanceModal
            attendanceClass={selectedClassForAttendance}
            attendanceRecords={attendanceRecords}
            setAttendanceRecords={setAttendanceRecords}
            handleMarkAllPresent={handleMarkAllPresent}
            handleSubmitAttendance={handleSubmitAttendance}
            onClose={() => setSelectedClassForAttendance(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
