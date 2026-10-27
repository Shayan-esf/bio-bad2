import { useState, useMemo } from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { submitCheckin } from '../../../../lib/checkin/checkin-api.js'

const JOINT_AREAS = [
  { id: 'neck', name: 'گردن و مهره‌های گردنی', icon: '👤' },
  { id: 'shoulder', name: 'سرشانه و روتاتور کاف', icon: '💪' },
  { id: 'elbow', name: 'آرنج و تاندون‌های بازو', icon: '🦾' },
  { id: 'lower_back', name: 'کمر و فیله‌های کمری', icon: '🧍' },
  { id: 'knee', name: 'زانو و کشکک / مینیسک', icon: '🦵' },
  { id: 'wrist', name: 'مچ دست و ساعد', icon: '✋' },
  { id: 'ankle', name: 'مچ پا و تاندون آشیل', icon: '🦶' },
]

const SLEEP_QUALITIES = [
  { id: 'excellent', name: 'عالی و عمیق', icon: '😴' },
  { id: 'good', name: 'خوب و کافی', icon: '🙂' },
  { id: 'fair', name: 'متوسط و مقطعی', icon: '😐' },
  { id: 'poor', name: 'ضعیف و نامنظم', icon: '😫' },
]

const DEFAULT_COACH_TASKS = [
  {
    id: 't_photos',
    title: '📸 ثبت عکس‌های فیگور ۴ جهته ناشتا',
    desc: 'نمای روبرو، پشت، پهلوی چپ و راست در نور یکنواخت و طبیعی',
    required: true,
  },
  {
    id: 't_metrics',
    title: '⚖️ ثبت وزن ناشتا و اندازه دور کمر',
    desc: 'ثبت دقیق وزن اول صبح پس از تخلیه و پیش از صبحانه',
    required: true,
  },
  {
    id: 't_sleep',
    title: '💤 سنجش کیفیت خواب و سطح انرژی',
    desc: 'بررسی ریکاوری سیستم عصبی، ساعات خواب شبانه و خستگی عضلانی',
    required: true,
  },
  {
    id: 't_joints',
    title: '🩺 پایش دردهای مفصلی و تاندونی',
    desc: 'گزارش هرگونه درد حین اجرای حرکات سنگین جهت تنظیم تمرین',
    required: false,
  },
  {
    id: 't_adherence',
    title: '🥗 درصد پایبندی به رژیم و مکمل‌ها',
    desc: 'میزان تعهد به گرم پروتئین، کالری روزانه و مکمل‌های ورزشی',
    required: true,
  },
  {
    id: 't_notes',
    title: '💬 یادداشت اختصاصی و سوالات برای مربی',
    desc: 'ثبت نکات خاص، احساس نیاز به تغییر وزنه، تمرین یا وعده‌ها',
    required: false,
  },
]

const QUICK_TAGS = [
  'افزایش توان در وزنه‌ها',
  'انرژی عالی حین تمرین',
  'افت انرژی در اواخر تمرین',
  'خستگی عضلانی زیاد',
  'پایبندی ۱۰۰٪ به ماکروها',
  'نیاز به تغییر روز استراحت',
  'حجم رژیم زیاد بود',
  'کیفیت خواب عالی',
]

export default function WeeklyCheckinSheet({
  S,
  user,
  close,
  onCheckinSuccess,
  coachName = 'استاد امینی',
  coachId = '',
  existingCheckin = null,
}) {
  const [viewExisting, setViewExisting] = useState(
    Boolean(existingCheckin && (existingCheckin.status === 'pending_review' || existingCheckin.status === 'reviewed'))
  )
  // Steps: 1: Coach Directives & Tasks, 2: Photos, 3: Biometrics & Sleep, 4: Joint Health, 5: Adherence & Message
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState(null)

  // 1. Tasks completion checklist
  const [completedTaskIds, setCompletedTaskIds] = useState(['t_photos', 't_metrics', 't_sleep', 't_adherence'])

  const toggleTask = taskId => {
    setCompletedTaskIds(prev =>
      prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
    )
  }

  // 2. Photos state (4 angles)
  const [photos, setPhotos] = useState({
    front: null,
    back: null,
    left: null,
    right: null,
  })

  // 3. Metrics state
  const lastWeight = useMemo(() => {
    if (Array.isArray(S?.bodyweight) && S.bodyweight.length > 0) {
      return S.bodyweight[0]?.w || 80
    }
    return S?.profile?.weightKg || 80
  }, [S?.bodyweight, S?.profile?.weightKg])

  const lastWaist = useMemo(() => {
    const m = S?.measurements?.[0]?.waist
    return m ? Number(m) : ''
  }, [S?.measurements])

  const [fastingWeight, setFastingWeight] = useState(String(lastWeight))
  const [waistCircumference, setWaistCircumference] = useState(lastWaist ? String(lastWaist) : '')
  const [avgSleepHours, setAvgSleepHours] = useState('7.5')
  const [sleepQuality, setSleepQuality] = useState('good')
  const [energyLevel, setEnergyLevel] = useState(4)
  const [stressLevel, setStressLevel] = useState(2)
  const [waterLiters, setWaterLiters] = useState('3.0')

  // 4. Joint Pain State
  const [hasJointPain, setHasJointPain] = useState(false)
  const [selectedJoints, setSelectedJoints] = useState({})

  // 5. Adherence & Notes
  const [dietAdherence, setDietAdherence] = useState(90)
  const [workoutAdherence, setWorkoutAdherence] = useState(95)
  const [supplementAdherence, setSupplementAdherence] = useState(90)
  const [traineeNotes, setTraineeNotes] = useState('')

  // Handle photo upload
  const handlePhotoUpload = (angleKey, e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setPhotos(prev => ({ ...prev, [angleKey]: reader.result }))
    }
    reader.readAsDataURL(file)
  }

  // Joint pain handlers
  const toggleJoint = jointId => {
    setSelectedJoints(prev => {
      const next = { ...prev }
      if (next[jointId]) {
        delete next[jointId]
      } else {
        next[jointId] = { severity: 'mild', note: '' }
      }
      return next
    })
  }

  const setJointSeverity = (jointId, severity) => {
    setSelectedJoints(prev => ({
      ...prev,
      [jointId]: { ...(prev[jointId] || {}), severity },
    }))
  }

  const setJointNote = (jointId, note) => {
    setSelectedJoints(prev => ({
      ...prev,
      [jointId]: { ...(prev[jointId] || {}), note },
    }))
  }

  const handleAddQuickTag = tag => {
    if (traineeNotes.includes(tag)) return
    setTraineeNotes(prev => (prev ? `${prev} • ${tag}` : tag))
  }

  // Submit check-in
  const handleSubmitCheckin = async () => {
    setIsSubmitting(true)
    const formattedJoints = Object.entries(selectedJoints).map(([areaId, data]) => {
      const areaObj = JOINT_AREAS.find(j => j.id === areaId)
      return {
        area: areaId,
        areaName: areaObj?.name || areaId,
        severity: data.severity,
        notes: data.note || '',
      }
    })

    const payload = {
      coachId: coachId || S?.profile?.dedicatedCoachId || '',
      coachName: coachName || S?.profile?.dedicatedCoachName || 'استاد امینی',
      userName: user?.name || S?.profile?.name || 'ورزشکار',
      fastingWeightKg: Number(fastingWeight) || lastWeight,
      waistCircumferenceCm: Number(waistCircumference) || null,
      avgSleepHours: Number(avgSleepHours) || 7.5,
      sleepQuality,
      energyLevel,
      stressLevel,
      waterLiters: Number(waterLiters) || 3.0,
      dietAdherencePct: Number(dietAdherence),
      workoutAdherencePct: Number(workoutAdherence),
      supplementAdherencePct: Number(supplementAdherence),
      jointPain: hasJointPain ? formattedJoints : [],
      photos,
      traineeNotes: traineeNotes.trim(),
      tasksCompleted: completedTaskIds,
      submittedAt: new Date().toISOString(),
    }

    try {
      const res = await submitCheckin(payload)
      setIsSubmitting(false)
      if (res.ok) {
        setSuccessMessage('فرم ارزیابی هوشمند با موفقیت به مربی ارسال شد!')
        onCheckinSuccess?.(res.checkin)
        setTimeout(() => {
          close?.()
        }, 1800)
      } else {
        alert(`خطا در ارسال فرم: ${res.error || 'عدم دسترسی'}`)
      }
    } catch (err) {
      setIsSubmitting(false)
      alert(`خطا در ارتباط با سرور: ${err.message}`)
    }
  }

  const photoAngles = [
    { key: 'front', label: 'نمای روبرو (Front)', cue: 'دست‌ها کنار بدن، شانه‌ها باز، شکم بدون انقباض شدید' },
    { key: 'back', label: 'نمای پشت (Back)', cue: 'پشت به دوربین، عضلات فیله و زیربغل مشخص' },
    { key: 'left', label: 'پهلوی چپ (Left Side)', cue: 'دید جانبی، زاویه ۹۰ درجه نسبت به دوربین' },
    { key: 'right', label: 'پهلوی راست (Right Side)', cue: 'وضعیت ستون فقرات و نمای جانبی شکم' },
  ]

  const stepsList = [
    { s: 1, title: 'ابلاغیه مربی' },
    { s: 2, title: 'عکس فیگور' },
    { s: 3, title: 'وزن و خواب' },
    { s: 4, title: 'سلامت مفاصل' },
    { s: 5, title: 'پایبندی و پیام' },
  ]

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col text-start select-none font-sans" dir="rtl">
      {/* Header */}
      <div className="pb-3.5 border-b border-black/5 dark:border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg border border-emerald-500/30 shrink-0">
            📋
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                ارزیابی هفتگی هوشمند (Weekly Check-in)
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 shrink-0">
                ارسال به مربی
              </span>
            </div>
            <p className="text-xs text-[var(--label-2)] m-0 mt-0.5">
              مربی ناظر: {coachName} • پایش تسک‌ها، فیگور، خواب و سلامت مفاصل
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          className="w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer transition-colors shrink-0"
        >
          ✕
        </button>
      </div>

      {/* View Existing Checkin Mode */}
      {viewExisting && existingCheckin ? (
        <div className="py-4 space-y-4 text-xs">
          {/* Status Alert Banner */}
          <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
            existingCheckin.status === 'reviewed'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
          }`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-xl shrink-0">{existingCheckin.status === 'reviewed' ? '✅' : '⏳'}</span>
              <div className="min-w-0">
                <span className="font-black text-xs block">
                  {existingCheckin.status === 'reviewed'
                    ? `ارزیابی هفته ${toPersianDigits(existingCheckin.weekNumber || 1)} بررسی و تایید شد`
                    : `ارزیابی هفته ${toPersianDigits(existingCheckin.weekNumber || 1)} در صف بررسی مربی`}
                </span>
                <span className="text-[11px] opacity-80 block truncate">
                  {existingCheckin.submittedAt
                    ? `تاریخ ارسال: ${new Date(existingCheckin.submittedAt).toLocaleDateString('fa-IR')}`
                    : 'ارسال شده برای مربی'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setViewExisting(false)}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] shrink-0 cursor-pointer shadow-xs"
            >
              ثبت ارزیابی جدید
            </button>
          </div>

          {/* Coach Feedback if Reviewed */}
          {existingCheckin.coachFeedback && (
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-black text-xs text-emerald-800 dark:text-emerald-300">
                  بازخورد و تحلیل مربی ({coachName}):
                </span>
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                  {existingCheckin.coachFeedback.planAdjustment === 'minor_adjust'
                    ? 'اصلاح جزیی برنامه'
                    : existingCheckin.coachFeedback.planAdjustment === 'overhaul'
                    ? 'بازنگری کلی برنامه'
                    : 'ادامه برنامه فعلی'}
                </span>
              </div>
              <p className="text-[11.5px] text-[var(--label)] leading-relaxed m-0">
                {existingCheckin.coachFeedback.comment || 'برنامه و پیشرفت شما مورد تایید است.'}
              </p>
            </div>
          )}

          {/* Submitted Metrics Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
              <span className="text-[10px] text-[var(--label-3)] block">وزن ناشتا</span>
              <span className="font-mono font-black text-xs text-[var(--label)] mt-0.5 block">
                {toPersianDigits(existingCheckin.fastingWeightKg || 0)} kg
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
              <span className="text-[10px] text-[var(--label-3)] block">میانگین خواب</span>
              <span className="font-mono font-black text-xs text-[var(--label)] mt-0.5 block">
                {toPersianDigits(existingCheckin.avgSleepHours || 0)} ساعت
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
              <span className="text-[10px] text-[var(--label-3)] block">پایبندی رژیم</span>
              <span className="font-mono font-black text-xs text-emerald-600 mt-0.5 block">
                ٪{toPersianDigits(existingCheckin.dietAdherencePct || 0)}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
              <span className="text-[10px] text-[var(--label-3)] block">پایبندی تمرین</span>
              <span className="font-mono font-black text-xs text-blue-600 mt-0.5 block">
                ٪{toPersianDigits(existingCheckin.workoutAdherencePct || 0)}
              </span>
            </div>
          </div>

          {/* Submitted Photos if Any */}
          {existingCheckin.photos && Object.values(existingCheckin.photos).some(Boolean) && (
            <div className="space-y-2">
              <span className="font-bold text-xs text-[var(--label)] block">عکس‌های فیگور ارسال شده:</span>
              <div className="grid grid-cols-4 gap-2">
                {photoAngles.map(angle => {
                  const img = existingCheckin.photos[angle.key]
                  return (
                    <div key={angle.key} className="space-y-1 text-center">
                      <div className="aspect-[3/4] rounded-xl overflow-hidden bg-black/10 border border-black/5 dark:border-white/5 flex items-center justify-center">
                        {img ? (
                          <img src={img} alt={angle.label} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[10px] text-[var(--label-3)]">بدون عکس</span>
                        )}
                      </div>
                      <span className="text-[9.5px] text-[var(--label-2)] block truncate">
                        {angle.label.split(' ')[0]}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Trainee Notes */}
          {existingCheckin.traineeNotes && (
            <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
              <span className="text-[10px] font-bold text-[var(--label-3)] block mb-1">یادداشت ارسالی شما:</span>
              <p className="text-xs text-[var(--label)] m-0 leading-relaxed">
                {existingCheckin.traineeNotes}
              </p>
            </div>
          )}
        </div>
      ) : (
        /* Fill Form Mode */
        <>
          {/* Stepper Progress Indicator */}
          <div className="py-2.5 px-1 border-b border-black/5 dark:border-white/10 flex items-center justify-between text-xs font-bold text-[var(--label-2)] mt-1 overflow-x-auto scrollbar-none">
            {stepsList.map(it => {
              const isDone = step > it.s
              const isCurr = step === it.s
              return (
                <div
                  key={it.s}
                  onClick={() => setStep(it.s)}
                  className={`flex items-center gap-1.5 cursor-pointer transition-all shrink-0 px-1 ${
                    isCurr ? 'text-emerald-600 dark:text-emerald-400 font-black' : isDone ? 'text-[var(--label)]' : 'opacity-50'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                    isCurr ? 'bg-emerald-600 text-white' : isDone ? 'bg-emerald-500/20 text-emerald-600' : 'bg-black/10 dark:bg-white/10'
                  }`}>
                    {isDone ? '✓' : toPersianDigits(it.s)}
                  </div>
                  <span className="text-[10.5px] whitespace-nowrap">{it.title}</span>
                </div>
              )
            })}
          </div>

          {/* Form Body */}
          <div className="py-3.5 space-y-4 text-xs">
            {successMessage ? (
              <div className="py-10 text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-600 flex items-center justify-center text-2xl mx-auto border border-emerald-500/30">
                  ✓
                </div>
                <h3 className="text-base font-black text-[var(--label)] m-0">{successMessage}</h3>
                <p className="text-xs text-[var(--label-3)]">
                  مربی پس از بررسی عکس‌ها و شاخص‌ها، برنامه شما را تایید یا به‌روزرسانی می‌کند.
                </p>
              </div>
            ) : (
              <>
                {/* STEP 1: Coach Directives & Tasks Checklist */}
                {step === 1 && (
                  <div className="space-y-3.5">
                    {/* Coach Directive / Announcement Card */}
                    <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-blue-500/10 border border-emerald-500/20 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">📢</span>
                          <span className="font-black text-xs text-emerald-800 dark:text-emerald-300">
                            پیام و ابلاغیه مربی ({coachName}):
                          </span>
                        </div>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-600/15 text-emerald-700 dark:text-emerald-300">
                          هفته جاری
                        </span>
                      </div>

                      <p className="text-[11.5px] text-[var(--label)] leading-relaxed m-0">
                        {existingCheckin?.coachFeedback?.comment
                          ? existingCheckin.coachFeedback.comment
                          : `سلام قهرمان! به موعد ارزیابی هفتگی رسیدیم. با توجه به فاز هایپرتروفی و شدت تمرینات، ارسال دقیق عکس‌های فیگور، وزن ناشتا و وضعیت مفاصل برای تصمیم‌گیری در مورد پیشروی وزنه‌ها و کالری الزامی است.`}
                      </p>

                      <div className="pt-2 border-t border-emerald-500/15 flex items-center justify-between text-[10.5px] text-[var(--label-2)]">
                        <span>🎯 فاز: هایپرتروفی و افزایش توده خالص</span>
                        <span>⏱ مهلت ارسال: تا پایان امشب</span>
                      </div>
                    </div>

                    {/* Coach Tasks Checklist */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-[var(--label)]">
                          تسک‌ها و تکالیف تعیین‌شده توسط مربی:
                        </span>
                        <span className="text-[10.5px] text-emerald-600 font-bold">
                          {toPersianDigits(completedTaskIds.length)} از {toPersianDigits(DEFAULT_COACH_TASKS.length)} انجام شده
                        </span>
                      </div>

                      <div className="space-y-2">
                        {DEFAULT_COACH_TASKS.map(task => {
                          const isDone = completedTaskIds.includes(task.id)
                          return (
                            <div
                              key={task.id}
                              onClick={() => toggleTask(task.id)}
                              className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                                isDone
                                  ? 'bg-emerald-500/5 border-emerald-500/25 text-[var(--label)]'
                                  : 'bg-[var(--surface-2)] border-black/5 dark:border-white/10 text-[var(--label-2)]'
                              }`}
                            >
                              <div className={`w-5 h-5 rounded-lg flex items-center justify-center text-xs mt-0.5 shrink-0 border ${
                                isDone
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'border-black/20 dark:border-white/20 bg-[var(--surface)]'
                              }`}>
                                {isDone ? '✓' : ''}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <span className={`text-xs font-bold block ${isDone ? 'text-[var(--label)]' : 'text-[var(--label-2)]'}`}>
                                    {task.title}
                                  </span>
                                  {task.required && (
                                    <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded-md shrink-0">
                                      الزامی
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10.5px] text-[var(--label-3)] block mt-0.5 leading-snug">
                                  {task.desc}
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-800 dark:text-blue-300 flex items-center gap-2">
                      <Icon name="info" size={16} className="shrink-0" />
                      <span className="text-[11px] leading-relaxed">
                        با زدن «شروع تکمیل ارزیابی»، اطلاعات و عکس‌های خود را در ۴ مرحله بعد ثبت کنید تا برای مربی ارسال شود.
                      </span>
                    </div>
                  </div>
                )}

                {/* STEP 2: 4-Angle Physique Photos */}
                {step === 2 && (
                  <div className="space-y-3.5">
                    <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-800 dark:text-blue-300">
                      <span className="font-black text-xs block mb-1">📸 راهنمای ثبت عکس‌های فیگور:</span>
                      <span className="text-[11px] opacity-90 block leading-relaxed">
                        عکس‌ها باید در نور طبیعی و یکسان، ترجیحاً صبح ناشتا و با لباس ورزشی مناسب گرفته شوند تا تغییرات درصد چربی و تقارن عضلانی به درستی قابل رویت باشد.
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {photoAngles.map(angle => {
                        const currentImg = photos[angle.key]
                        return (
                          <div
                            key={angle.key}
                            className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 flex flex-col justify-between space-y-2 relative"
                          >
                            <div>
                              <span className="font-extrabold text-[var(--label)] text-xs block truncate">
                                {angle.label}
                              </span>
                              <span className="text-[10px] text-[var(--label-3)] block mt-0.5 line-clamp-1">
                                {angle.cue}
                              </span>
                            </div>

                            {currentImg ? (
                              <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-black/20 border border-black/10 dark:border-white/10 group">
                                <img src={currentImg} alt={angle.label} className="w-full h-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() => setPhotos(p => ({ ...p, [angle.key]: null }))}
                                  className="absolute top-1.5 start-1.5 p-1 rounded-lg bg-black/60 text-white hover:bg-rose-600 transition-colors cursor-pointer"
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <label className="aspect-[3/4] rounded-xl border-2 border-dashed border-black/15 dark:border-white/15 hover:border-emerald-500/50 bg-[var(--surface)] flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors p-2 text-center">
                                <Icon name="camera" size={20} className="text-[var(--label-3)]" />
                                <span className="text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400">
                                  افزودن عکس
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={e => handlePhotoUpload(angle.key, e)}
                                />
                              </label>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 3: Weight, Waist, Sleep & Energy */}
                {step === 3 && (
                  <div className="space-y-3.5">
                    {/* Fasting Weight & Waist */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="font-black text-xs text-[var(--label)]">
                            وزن ناشتای امروز:
                          </label>
                          <span className="text-[10px] text-[var(--label-3)]">
                            قبلی: {toPersianDigits(lastWeight)} kg
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            step="0.1"
                            value={fastingWeight}
                            onChange={e => setFastingWeight(e.target.value)}
                            className="flex-1 px-3 py-2 rounded-xl border border-black/10 dark:border-white/10 bg-[var(--surface)] text-sm font-mono font-bold text-[var(--label)] focus:outline-none focus:border-emerald-500"
                            placeholder="78.5"
                          />
                          <span className="text-xs font-bold text-[var(--label-2)]">کیلوگرم</span>
                        </div>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="font-black text-xs text-[var(--label)]">
                            اندازه دور کمر ناشتا:
                          </label>
                          <span className="text-[10px] text-[var(--label-3)]">
                            اختیاری
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            step="0.5"
                            value={waistCircumference}
                            onChange={e => setWaistCircumference(e.target.value)}
                            className="flex-1 px-3 py-2 rounded-xl border border-black/10 dark:border-white/10 bg-[var(--surface)] text-sm font-mono font-bold text-[var(--label)] focus:outline-none focus:border-emerald-500"
                            placeholder="82.0"
                          />
                          <span className="text-xs font-bold text-[var(--label-2)]">سانتی‌متر</span>
                        </div>
                      </div>
                    </div>

                    {/* Sleep Duration & Quality */}
                    <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="font-black text-xs text-[var(--label)]">
                          میانگین ساعات خواب شبانه این هفته:
                        </label>
                        <span className="font-mono font-bold text-xs text-emerald-600">
                          {toPersianDigits(avgSleepHours)} ساعت
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="4"
                          max="12"
                          step="0.5"
                          value={avgSleepHours}
                          onChange={e => setAvgSleepHours(e.target.value)}
                          className="w-full accent-emerald-600 cursor-pointer"
                        />
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-[var(--label-2)] block mb-1.5">
                          کیفیت خواب و بازیابی زیستی:
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {SLEEP_QUALITIES.map(sq => (
                            <button
                              key={sq.id}
                              type="button"
                              onClick={() => setSleepQuality(sq.id)}
                              className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center gap-1 cursor-pointer ${
                                sleepQuality === sq.id
                                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-800 dark:text-emerald-300 font-bold'
                                  : 'bg-[var(--surface)] border-black/5 dark:border-white/5 text-[var(--label-2)]'
                              }`}
                            >
                              <span className="text-base">{sq.icon}</span>
                              <span className="text-[10.5px]">{sq.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Energy & Stress */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="font-black text-xs text-[var(--label)]">
                            سطح انرژی حین تمرین (۱ تا ۵):
                          </label>
                          <span className="font-mono font-bold text-amber-500 text-sm">
                            {'★'.repeat(energyLevel)}{'☆'.repeat(5 - energyLevel)}
                          </span>
                        </div>

                        <div className="grid grid-cols-5 gap-1 text-center">
                          {[1, 2, 3, 4, 5].map(lvl => (
                            <button
                              key={lvl}
                              type="button"
                              onClick={() => setEnergyLevel(lvl)}
                              className={`py-1.5 rounded-xl border font-bold text-xs cursor-pointer transition-all ${
                                energyLevel === lvl
                                  ? 'bg-amber-500 text-stone-950 border-amber-500'
                                  : 'bg-[var(--surface)] border-black/5 dark:border-white/5 text-[var(--label-2)]'
                              }`}
                            >
                              {toPersianDigits(lvl)}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="font-black text-xs text-[var(--label)]">
                            میزان مصرف آب روزانه:
                          </label>
                          <span className="font-mono font-bold text-blue-600 text-xs">
                            {toPersianDigits(waterLiters)} لیتر
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min="1.5"
                            max="6.0"
                            step="0.5"
                            value={waterLiters}
                            onChange={e => setWaterLiters(e.target.value)}
                            className="w-full accent-blue-600 cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 4: Joint Pain & Musculoskeletal Health */}
                {step === 4 && (
                  <div className="space-y-3.5">
                    <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 flex items-center justify-between">
                      <div>
                        <span className="font-black text-xs text-[var(--label)] block">
                          آیا در این هفته احساس درد مفصل یا آسیب‌دیدگی داشته‌اید؟
                        </span>
                        <span className="text-[10.5px] text-[var(--label-3)]">
                          گزارش درد به مربی اجازه می‌دهد حرکات خطرزا را فوراً اصلاح کند.
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setHasJointPain(v => !v)}
                        className={`px-3 py-1.5 rounded-xl font-black text-xs cursor-pointer transition-all ${
                          hasJointPain
                            ? 'bg-rose-500 text-white'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {hasJointPain ? 'بله، درد داشتم' : 'خیر، کاملاً سالم'}
                      </button>
                    </div>

                    {hasJointPain && (
                      <div className="space-y-3">
                        <div className="font-bold text-xs text-rose-600 dark:text-rose-400">
                          انتخاب نواحی دردناک برای گزارش به مربی:
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {JOINT_AREAS.map(joint => {
                            const isSelected = Boolean(selectedJoints[joint.id])
                            const jointData = selectedJoints[joint.id] || {}

                            return (
                              <div
                                key={joint.id}
                                className={`p-3 rounded-2xl border transition-all space-y-2 ${
                                  isSelected
                                    ? 'bg-rose-500/10 border-rose-500 text-[var(--label)]'
                                    : 'bg-[var(--surface-2)] border-black/5 dark:border-white/10 text-[var(--label-2)]'
                                }`}
                              >
                                <div
                                  onClick={() => toggleJoint(joint.id)}
                                  className="flex items-center justify-between cursor-pointer"
                                >
                                  <div className="flex items-center gap-2">
                                    <span>{joint.icon}</span>
                                    <span className="font-bold text-xs">{joint.name}</span>
                                  </div>
                                  <span className="text-xs">{isSelected ? '✓' : '+'}</span>
                                </div>

                                {isSelected && (
                                  <div className="pt-2 border-t border-rose-500/20 space-y-2 text-xs">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-[10.5px] text-[var(--label-3)]">شدت:</span>
                                      {['mild', 'moderate', 'severe'].map(sev => {
                                        const sevLabel = sev === 'mild' ? 'خفیف' : sev === 'moderate' ? 'متوسط' : 'شدید'
                                        return (
                                          <button
                                            key={sev}
                                            type="button"
                                            onClick={() => setJointSeverity(joint.id, sev)}
                                            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                                              jointData.severity === sev
                                                ? 'bg-rose-600 text-white'
                                                : 'bg-[var(--surface)] border border-black/10 dark:border-white/10 text-[var(--label-2)]'
                                            }`}
                                          >
                                            {sevLabel}
                                          </button>
                                        )
                                      })}
                                    </div>

                                    <input
                                      type="text"
                                      placeholder="در چه حرکتی درد احساس شد؟"
                                      value={jointData.note || ''}
                                      onChange={e => setJointNote(joint.id, e.target.value)}
                                      className="w-full px-2.5 py-1 rounded-lg border border-black/10 dark:border-white/10 bg-[var(--surface)] text-[11px] text-[var(--label)] focus:outline-none"
                                    />
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* STEP 5: Adherence & Message to Coach */}
                {step === 5 && (
                  <div className="space-y-3.5">
                    {/* Diet Adherence */}
                    <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="font-black text-xs text-[var(--label)]">
                          درصد پایبندی به رژیم غذایی تجویزی:
                        </label>
                        <span className="font-mono font-bold text-emerald-600 text-xs">
                          ٪{toPersianDigits(dietAdherence)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="50"
                        max="100"
                        step="5"
                        value={dietAdherence}
                        onChange={e => setDietAdherence(e.target.value)}
                        className="w-full accent-emerald-600 cursor-pointer"
                      />
                    </div>

                    {/* Workout Adherence */}
                    <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="font-black text-xs text-[var(--label)]">
                          درصد پایبندی به جلسات تمرینی و وزنه‌ها:
                        </label>
                        <span className="font-mono font-bold text-blue-600 text-xs">
                          ٪{toPersianDigits(workoutAdherence)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="50"
                        max="100"
                        step="5"
                        value={workoutAdherence}
                        onChange={e => setWorkoutAdherence(e.target.value)}
                        className="w-full accent-blue-600 cursor-pointer"
                      />
                    </div>

                    {/* Quick Tags */}
                    <div>
                      <span className="text-[11px] font-bold text-[var(--label-2)] block mb-1.5">
                        برچسب‌های سریع وضعیت هفته:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_TAGS.map(tag => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => handleAddQuickTag(tag)}
                            className="px-2.5 py-1 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 text-[10.5px] font-medium text-[var(--label-2)] hover:border-emerald-500/50 hover:text-emerald-600 transition-colors cursor-pointer"
                          >
                            + {tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Trainee Message */}
                    <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-1.5">
                      <label className="font-black text-xs text-[var(--label)] block">
                        پیام، توضیحات و سوالات شما به {coachName}:
                      </label>
                      <textarea
                        rows={3}
                        value={traineeNotes}
                        onChange={e => setTraineeNotes(e.target.value)}
                        placeholder="اگر احساس خستگی، ضعف در عضله خاص یا درخواست تغییر در وعده یا حرکتی دارید، اینجا بنویسید..."
                        className="w-full p-2.5 rounded-xl border border-black/10 dark:border-white/10 bg-[var(--surface)] text-xs text-[var(--label)] focus:outline-none focus:border-emerald-500 resize-none leading-relaxed"
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Modal Footer Controls */}
          {!successMessage && (
            <div className="pt-3 border-t border-black/5 dark:border-white/10 flex items-center justify-between">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep(s => s - 1)}
                  className="px-4 py-2 rounded-xl border border-black/10 dark:border-white/10 text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer"
                >
                  مرحله قبل
                </button>
              ) : (
                <div />
              )}

              {step < 5 ? (
                <button
                  type="button"
                  onClick={() => setStep(s => s + 1)}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span>{step === 1 ? 'شروع تکمیل ارزیابی' : 'مرحله بعد'}</span>
                  <Icon name="chevronLeft" size={12} />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmitCheckin}
                  className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-md cursor-pointer disabled:opacity-50 inline-flex items-center gap-2"
                >
                  <Icon name="check" size={13} />
                  <span>{isSubmitting ? 'در حال ارسال فرم...' : 'ارسال نهایی به مربی'}</span>
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}
