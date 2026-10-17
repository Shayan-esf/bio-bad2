import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'
import {
  ensureTrainerState,
  addClass,
  updateClass,
  deleteClass,
  saveAttendance,
} from '../../../../lib/trainer/trainer.js'

const CLASS_PRESETS = [
  {
    title: 'کلاس کراس‌فیت و آمادگی جسمانی (CrossFit & HIIT)',
    location: 'سالن شماره ۱ کراس‌فیت',
    schedule: 'روزهای زوج • ۱۸:۳۰ الی ۲۰:۰۰',
    capacity: 15,
    totalPlannedSessions: 12,
  },
  {
    title: 'کارگاه کالیستنیکس و حرکات مهارتی (Calisthenics Core)',
    location: 'سالن ژیمناستیک و ژیم‌بار',
    schedule: 'روزهای فرد • ۱۰:۰۰ الی ۱۱:۳۰',
    capacity: 10,
    totalPlannedSessions: 12,
  },
  {
    title: 'سانس هایپرتروفی و پرورش اندام پیشرفته',
    location: 'سالن وزنه‌های آزاد - جایگاه A',
    schedule: 'روزهای زوج • ۲۰:۰۰ الی ۲۱:۳۰',
    capacity: 12,
    totalPlannedSessions: 24,
  },
  {
    title: 'سانس پیلاتس و انعطاف فانکشنال',
    location: 'استودیو شماره ۳ فیتنس',
    schedule: 'روزهای فرد • ۱۶:۰۰ الی ۱۷:۱۵',
    capacity: 14,
    totalPlannedSessions: 12,
  },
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
          {filteredClasses.map(cls => {
            const capacity = Number(cls.capacity) || 1
            const booked = Number(cls.booked) || 0
            const capacityPct = Math.round((booked / capacity) * 100)
            const isFull = booked >= capacity
            const planned = Number(cls.totalPlannedSessions) || 12
            const completed = Number(cls.completedSessions) || 0
            const remainingSessions = Math.max(0, planned - completed)
            const isExpiringTerm = remainingSessions <= 2
            const enrolled = cls.enrolledTrainees || []

            return (
              <motion.div
                key={cls.id}
                whileHover={{ y: -3, scale: 1.008 }}
                transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                onClick={() => setSelectedClassForDetails(cls)}
                className="p-3.5 sm:p-4.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs hover:border-blue-500/50 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-3.5 relative overflow-hidden bg-gradient-to-br from-blue-500/5 via-[var(--surface)] to-transparent group"
              >
                {/* Top Row: Coach Tag & Status Pill */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <div className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center text-[11px] font-black shrink-0">
                        <Icon name="users" size={12} />
                      </div>
                      <span className="text-[11px] font-extrabold text-[var(--label-2)] truncate">
                        {cls.coachName || 'مربی ارشد'}
                      </span>
                    </div>

                    <span
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full border shrink-0 ${
                        isFull
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25'
                          : capacityPct >= 80
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25'
                          : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                      }`}
                    >
                      {isFull ? 'تکمیل ظرفیت' : `${toPersianDigits(capacity - booked)} جای خالی`}
                    </span>
                  </div>

                  {/* Class Title */}
                  <h3 className="text-xs sm:text-sm font-black text-[var(--label)] leading-snug m-0 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {cls.title}
                  </h3>

                  {/* Schedule & Location metadata */}
                  <div className="mt-2.5 space-y-1.5 text-xs text-[var(--label-2)]">
                    <div className="flex items-center gap-2 bg-[var(--surface-2)]/70 px-2.5 py-1.5 rounded-xl border border-[var(--sep)]">
                      <Icon name="clock" size={12} className="text-blue-500 shrink-0" />
                      <span className="font-medium text-[11px] truncate">{cls.schedule}</span>
                    </div>

                    <div className="flex items-center gap-2 bg-[var(--surface-2)]/70 px-2.5 py-1.5 rounded-xl border border-[var(--sep)]">
                      <Icon name="mapPin" size={12} className="text-amber-500 shrink-0" />
                      <span className="truncate font-medium text-[11px]">{cls.location}</span>
                    </div>
                  </div>

                  {/* Enrolled Trainees Avatar Preview */}
                  {enrolled.length > 0 && (
                    <div className="mt-2 flex items-center justify-between text-[10.5px] text-[var(--label-3)]">
                      <span>شاگردان عضو ({toPersianDigits(enrolled.length)} نفر):</span>
                      <div className="flex items-center -space-x-1.5 rtl:space-x-reverse">
                        {enrolled.slice(0, 3).map((name, i) => (
                          <div
                            key={i}
                            title={name}
                            className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-[9px] font-black flex items-center justify-center border border-[var(--surface)] shadow-2xs"
                          >
                            {name.charAt(0)}
                          </div>
                        ))}
                        {enrolled.length > 3 && (
                          <div className="w-5 h-5 rounded-full bg-[var(--surface-2)] text-[var(--label-3)] text-[9px] font-bold flex items-center justify-center border border-[var(--sep)]">
                            +{toPersianDigits(enrolled.length - 3)}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Capacity Progress Bar & Term Telemetry */}
                <div className="space-y-2.5 pt-2.5 border-t border-[var(--sep)]">
                  {/* Meter */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-bold mb-1">
                      <span className="text-[var(--label-3)] text-[10.5px]">اشغال ظرفیت سالن:</span>
                      <span className="font-mono text-[var(--label)] text-[11px]">
                        {toPersianDigits(booked)} از {toPersianDigits(capacity)} نفر (٪{toPersianDigits(capacityPct)})
                      </span>
                    </div>

                    <div className="h-2 w-full bg-black/10 dark:bg-white/10 rounded-full overflow-hidden p-0.5 border border-[var(--sep)]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          capacityPct >= 95
                            ? 'bg-gradient-to-r from-rose-500 to-red-600'
                            : capacityPct >= 80
                            ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                            : 'bg-gradient-to-r from-emerald-500 to-teal-500'
                        }`}
                        style={{ width: `${Math.min(100, capacityPct)}%` }}
                      />
                    </div>
                  </div>

                  {/* Term status */}
                  <div className="flex items-center justify-between text-[10.5px] text-[var(--label-3)]">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span>پیشرفت ترم:</span>
                      <span className="font-bold text-[var(--label-2)] font-mono">
                        {toPersianDigits(completed)} از {toPersianDigits(planned)} جلسه
                      </span>
                      {isExpiringTerm && (
                        <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                          {toPersianDigits(remainingSessions)} جلسه مانده
                        </span>
                      )}
                    </div>

                    {cls.waitlistCount > 0 && (
                      <span className="text-[9.5px] font-extrabold px-1.5 py-0.2 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                        {toPersianDigits(cls.waitlistCount)} رزرو
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        setSelectedClassForDetails(cls)
                      }}
                      className="flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-black bg-[var(--surface-2)] hover:bg-black/10 dark:hover:bg-white/10 text-[var(--label)] border border-[var(--sep)] cursor-pointer transition-colors text-center inline-flex items-center justify-center gap-1"
                    >
                      <Icon name="users" size={12} className="text-blue-500" />
                      <span>جزئیات و اعضا</span>
                    </button>

                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        handleOpenAttendance(cls)
                      }}
                      className="py-1.5 px-2.5 rounded-xl text-[11px] font-bold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 cursor-pointer transition-colors inline-flex items-center gap-1"
                    >
                      <Icon name="checkCircle" size={12} />
                      <span>حضور و غیاب</span>
                    </button>

                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        handleCompleteSession(cls.id)
                      }}
                      className="py-1.5 px-2.5 rounded-xl text-[11px] font-black bg-blue-600 hover:bg-blue-500 text-white shadow-xs cursor-pointer transition-all inline-flex items-center gap-1 active:scale-95"
                      title="برگزاری و کسر یک جلسه امروز"
                    >
                      <Icon name="plus" size={12} />
                      <span className="hidden sm:inline">برگزاری</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* 3. Class Details Modal (صفحه جزئیات و مدیریت کلاس) */}
      <AnimatePresence>
        {selectedClassForDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-text">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-2xl p-4 sm:p-5 w-full max-w-xl max-h-[90vh] overflow-y-auto space-y-4 text-start"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Icon name="dumbbell" size={16} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0 truncate">
                      {selectedClassForDetails.title}
                    </h3>
                    <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5 truncate">
                      مربی دوره: {selectedClassForDetails.coachName || 'مربی ارشد'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedClassForDetails(null)}
                  className="p-1 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-2)] cursor-pointer transition-colors"
                >
                  <Icon name="xmark" size={17} />
                </button>
              </div>

              {/* 4-Stat Metric Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
                  <div className="text-[10px] text-[var(--label-3)]">اشغال سالن</div>
                  <div className="text-xs sm:text-sm font-black font-mono text-[var(--label)] mt-0.5">
                    {toPersianDigits(selectedClassForDetails.booked || 0)} / {toPersianDigits(selectedClassForDetails.capacity || 0)}
                  </div>
                </div>

                <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
                  <div className="text-[10px] text-[var(--label-3)]">جلسات ترم</div>
                  <div className="text-xs sm:text-sm font-black font-mono text-blue-600 dark:text-blue-400 mt-0.5">
                    {toPersianDigits(selectedClassForDetails.completedSessions || 0)} از {toPersianDigits(selectedClassForDetails.totalPlannedSessions || 12)}
                  </div>
                </div>

                <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
                  <div className="text-[10px] text-[var(--label-3)]">جلسات باقیمانده</div>
                  <div className="text-xs sm:text-sm font-black font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {toPersianDigits(
                      Math.max(
                        0,
                        (selectedClassForDetails.totalPlannedSessions || 12) -
                          (selectedClassForDetails.completedSessions || 0)
                      )
                    )}{' '}
                    جلسه
                  </div>
                </div>

                <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
                  <div className="text-[10px] text-[var(--label-3)]">لیست انتظار</div>
                  <div className="text-xs sm:text-sm font-black font-mono text-amber-600 dark:text-amber-400 mt-0.5">
                    {toPersianDigits(selectedClassForDetails.waitlistCount || 0)} نفر
                  </div>
                </div>
              </div>

              {/* Schedule & Venue Card */}
              <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2 text-xs">
                <div className="flex items-center gap-2 text-[var(--label-2)]">
                  <Icon name="clock" size={14} className="text-blue-500 shrink-0" />
                  <span className="font-bold">برنامه هفتگی:</span>
                  <span className="text-[var(--label)] font-medium">{selectedClassForDetails.schedule}</span>
                </div>
                <div className="flex items-center gap-2 text-[var(--label-2)]">
                  <Icon name="mapPin" size={14} className="text-amber-500 shrink-0" />
                  <span className="font-bold">مکان برگزاری:</span>
                  <span className="text-[var(--label)] font-medium">{selectedClassForDetails.location}</span>
                </div>
              </div>

              {/* Enrolled Trainees Management Section */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Icon name="users" size={14} className="text-blue-500" />
                    <h4 className="text-xs font-black text-[var(--label)] m-0">
                      ورزشکاران و شاگردان ثبت‌نام‌شده ({toPersianDigits(selectedClassForDetails.enrolledTrainees?.length || 0)} نفر)
                    </h4>
                  </div>
                  <span className="text-[10px] text-[var(--label-3)]">
                    ظرفیت باقیمانده: {toPersianDigits(Math.max(0, (selectedClassForDetails.capacity || 0) - (selectedClassForDetails.enrolledTrainees?.length || 0)))} نفر
                  </span>
                </div>

                {/* Quick Add Trainee Input */}
                <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
                  <div className="text-[10.5px] font-bold text-[var(--label-3)]">
                    ثبت‌نام شاگرد جدید در این سانس:
                  </div>
                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                    {traineesList.length > 0 ? (
                      <select
                        value={selectedTraineeToEnroll}
                        onChange={e => {
                          setSelectedTraineeToEnroll(e.target.value)
                          setCustomStudentName('')
                        }}
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] font-bold cursor-pointer"
                      >
                        <option value="">-- انتخاب از شاگردان پنل --</option>
                        {traineesList.map(t => (
                          <option key={t.id} value={t.name}>
                            {t.name} ({t.membershipTier === 'private' ? 'VIP' : 'نیمه‌خصوصی'})
                          </option>
                        ))}
                      </select>
                    ) : null}

                    <input
                      type="text"
                      placeholder="یا نوشتن نام شاگرد جدید..."
                      value={customStudentName}
                      onChange={e => {
                        setCustomStudentName(e.target.value)
                        setSelectedTraineeToEnroll('')
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)]"
                    />

                    <button
                      type="button"
                      onClick={handleEnrollTrainee}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shrink-0 cursor-pointer shadow-2xs"
                    >
                      + ثبت‌نام
                    </button>
                  </div>
                </div>

                {/* Enrolled Trainees List */}
                {(!selectedClassForDetails.enrolledTrainees || selectedClassForDetails.enrolledTrainees.length === 0) ? (
                  <div className="py-5 text-center text-xs text-[var(--label-3)]">
                    هنوز شاگردی برای این سانس ثبت‌نام نشده است.
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {selectedClassForDetails.enrolledTrainees.map((name, idx) => (
                      <div
                        key={idx}
                        className="p-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-black text-[10px] flex items-center justify-center shrink-0">
                            {name.charAt(0)}
                          </div>
                          <span className="font-bold text-[var(--label)]">{name}</span>
                          <span className="text-[9.5px] px-1.5 py-0.2 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold">
                            عضو رسمی
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveTrainee(name)}
                          className="p-1 text-[var(--label-3)] hover:text-rose-500 cursor-pointer transition-colors"
                          title="حذف از این کلاس"
                        >
                          <Icon name="trash" size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons Footer */}
              <div className="flex items-center justify-between flex-wrap gap-2 pt-3 border-t border-[var(--sep)]">
                <button
                  type="button"
                  onClick={() => handleDeleteClass(selectedClassForDetails.id)}
                  className="px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-bold cursor-pointer transition-colors"
                >
                  حذف این سانس
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedClassForDetails
                      setSelectedClassForDetails(null)
                      handleOpenAttendance(target)
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Icon name="checkCircle" size={13} />
                    <span>حضور و غیاب سانس</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCompleteSession(selectedClassForDetails.id)}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Icon name="plus" size={13} />
                    <span>برگزاری یک جلسه</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. Add Class Modal (فرم تعریف کلاس جدید) */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-text">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-2xl p-4 sm:p-5 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-4 text-start"
            >
              <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Icon name="dumbbell" size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-[var(--label)] m-0">
                      تعریف سانس و کلاس گروهی جدید
                    </h3>
                    <p className="text-[11px] text-[var(--label-3)] m-0">
                      ثبت در برنامه هفتگی باشگاه و بازگشایی ظرفیت ثبت‌نام
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-2)] cursor-pointer"
                >
                  <Icon name="xmark" size={17} />
                </button>
              </div>

              {/* Quick Presets Bar */}
              <div className="space-y-1.5">
                <span className="text-[10.5px] font-bold text-[var(--label-3)]">
                  الگوهای پیش‌فرض و سریع:
                </span>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {CLASS_PRESETS.map((preset, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className="shrink-0 px-2.5 py-1 rounded-lg bg-[var(--surface-2)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] text-[11px] text-[var(--label-2)] hover:text-[var(--label)] transition-colors cursor-pointer"
                    >
                      + {preset.title.split('(')[0].trim()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input Form */}
              <form onSubmit={handleCreateClass} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                    عنوان کلاس یا سانس:
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="مثلاً: سانس کراس‌فیت و آمادگی جسمانی عصر"
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-blue-500 font-bold"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                      مربی مسئول دوره:
                    </label>
                    <input
                      type="text"
                      placeholder="استاد شایان"
                      value={newCoachName}
                      onChange={e => setNewCoachName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                      مکان و سالن برگزاری:
                    </label>
                    <input
                      type="text"
                      placeholder="سالن شماره ۱ کراس‌فیت"
                      value={newLocation}
                      onChange={e => setNewLocation(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                    زمان و روزهای برگزاری:
                  </label>
                  <input
                    type="text"
                    placeholder="روزهای زوج • ۱۸:۳۰ الی ۲۰:۰۰"
                    value={newSchedule}
                    onChange={e => setNewSchedule(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                      ظرفیت کل سالن (نفر):
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={newCapacity}
                      onChange={e => setNewCapacity(Number(e.target.value) || 1)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] font-mono font-bold text-center focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                      جلسات کل ترم:
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={newPlannedSessions}
                      onChange={e => setNewPlannedSessions(Number(e.target.value) || 12)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] font-mono font-bold text-center focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--sep)]">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] text-[var(--label-2)] hover:bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
                  >
                    انصراف
                  </button>

                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-xs cursor-pointer"
                  >
                    ثبت و ذخیره سانس جدید
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Class Attendance Checklist Modal */}
      <AnimatePresence>
        {selectedClassForAttendance && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-text">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-2xl p-4 sm:p-5 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-4 text-start"
            >
              <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Icon name="checkCircle" size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-[var(--label)] m-0">
                      ثبت حضور و غیاب: {selectedClassForAttendance.title}
                    </h3>
                    <p className="text-[11px] text-[var(--label-3)] m-0">
                      جلسه {toPersianDigits((selectedClassForAttendance.completedSessions || 0) + 1)} از {toPersianDigits(selectedClassForAttendance.totalPlannedSessions || 12)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedClassForAttendance(null)}
                  className="p-1 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-2)] cursor-pointer"
                >
                  <Icon name="xmark" size={17} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[var(--label-3)]">
                  لیست اعضای حاضر در جلسه:
                </span>
                <button
                  type="button"
                  onClick={handleMarkAllPresent}
                  className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  علامت‌گذاری همه به عنوان حاضر
                </button>
              </div>

              {/* Trainees Checklist */}
              {(!selectedClassForAttendance.enrolledTrainees || selectedClassForAttendance.enrolledTrainees.length === 0) ? (
                <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-center text-xs text-[var(--label-3)]">
                  هنوز شاگردی برای این کلاس ثبت‌نام نشده است. ابتدا از بخش «جزئیات»، شاگردان را اضافه کنید.
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {selectedClassForAttendance.enrolledTrainees.map((name, idx) => {
                    const currentStatus = attendanceRecords[name] || 'present'
                    return (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-lg bg-blue-500/15 text-blue-600 font-bold text-[10.5px] flex items-center justify-center">
                            {name.charAt(0)}
                          </div>
                          <span className="font-bold text-[var(--label)]">{name}</span>
                        </div>

                        {/* Status Radio Pills */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setAttendanceRecords(prev => ({ ...prev, [name]: 'present' }))
                            }
                            className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold cursor-pointer transition-colors ${
                              currentStatus === 'present'
                                ? 'bg-emerald-600 text-white shadow-2xs'
                                : 'bg-[var(--surface)] text-[var(--label-3)] hover:text-[var(--label)] border border-[var(--sep)]'
                            }`}
                          >
                            حاضر
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setAttendanceRecords(prev => ({ ...prev, [name]: 'late' }))
                            }
                            className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold cursor-pointer transition-colors ${
                              currentStatus === 'late'
                                ? 'bg-amber-600 text-white shadow-2xs'
                                : 'bg-[var(--surface)] text-[var(--label-3)] hover:text-[var(--label)] border border-[var(--sep)]'
                            }`}
                          >
                            تأخیر
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setAttendanceRecords(prev => ({ ...prev, [name]: 'absent' }))
                            }
                            className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold cursor-pointer transition-colors ${
                              currentStatus === 'absent'
                                ? 'bg-rose-600 text-white shadow-2xs'
                                : 'bg-[var(--surface)] text-[var(--label-3)] hover:text-[var(--label)] border border-[var(--sep)]'
                            }`}
                          >
                            غایب
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Submit Attendance */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--sep)]">
                <button
                  type="button"
                  onClick={() => setSelectedClassForAttendance(null)}
                  className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] text-[var(--label-2)] hover:bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
                >
                  انصراف
                </button>

                <button
                  type="button"
                  onClick={handleSubmitAttendance}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Icon name="check" size={13} />
                  <span>ثبت قطعی حضور و کسر جلسه</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
