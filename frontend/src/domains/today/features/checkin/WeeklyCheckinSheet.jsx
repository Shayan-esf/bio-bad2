import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { submitCheckin, fetchCheckins } from '../../../../lib/checkin/checkin-api.js'

const JOINT_AREAS = [
  { id: 'neck', name: 'گردن و مهره‌های گردنی', icon: '👤' },
  { id: 'shoulder', name: 'سرشانه و تاندون روتاتور کاف', icon: '💪' },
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

export default function WeeklyCheckinSheet({
  S,
  user,
  close,
  onCheckinSuccess,
  coachName = 'مربی اختصاصی',
  coachId = '',
}) {
  const [step, setStep] = useState(1) // 1: Photos, 2: Metrics, 3: Joint Pain, 4: Adherence & Notes
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState(null)

  // 1. Photos state (4 angles: Front, Back, Left, Right)
  const [photos, setPhotos] = useState({
    front: null,
    back: null,
    left: null,
    right: null,
  })

  // 2. Metrics state
  const lastWeight = useMemo(() => {
    if (Array.isArray(S?.bodyweight) && S.bodyweight.length > 0) {
      return S.bodyweight[0]?.w || 80
    }
    return S?.profile?.weightKg || 80
  }, [S?.bodyweight, S?.profile?.weightKg])

  const [fastingWeight, setFastingWeight] = useState(String(lastWeight))
  const [avgSleepHours, setAvgSleepHours] = useState('7.5')
  const [sleepQuality, setSleepQuality] = useState('good')
  const [energyLevel, setEnergyLevel] = useState(4)

  // 3. Joint Pain State
  const [hasJointPain, setHasJointPain] = useState(false)
  const [selectedJoints, setSelectedJoints] = useState({}) // { [jointId]: { severity: 'mild'|'moderate'|'severe', note: '' } }

  // 4. Adherence & Notes
  const [dietAdherence, setDietAdherence] = useState(90)
  const [workoutAdherence, setWorkoutAdherence] = useState(95)
  const [traineeNotes, setTraineeNotes] = useState('')

  // Handle image upload from file or camera
  const handlePhotoUpload = (angleKey, e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setPhotos(prev => ({ ...prev, [angleKey]: reader.result }))
    }
    reader.readAsDataURL(file)
  }

  // Toggle joint pain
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
      coachName: coachName || S?.profile?.dedicatedCoachName || 'مربی رسمی',
      userName: user?.name || S?.profile?.name || 'ورزشکار',
      fastingWeightKg: Number(fastingWeight) || lastWeight,
      avgSleepHours: Number(avgSleepHours) || 7.5,
      sleepQuality,
      energyLevel,
      dietAdherencePct: Number(dietAdherence),
      workoutAdherencePct: Number(workoutAdherence),
      jointPain: hasJointPain ? formattedJoints : [],
      photos,
      traineeNotes: traineeNotes.trim(),
      submittedAt: new Date().toISOString(),
    }

    try {
      const res = await submitCheckin(payload)
      setIsSubmitting(false)
      if (res.ok) {
        setSuccessMessage('فرم ارزیابی هفتگی با موفقیت برای مربی ارسال شد!')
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
    { key: 'left', label: 'پهلوی چپ (Left Side)', cue: 'دید جانبی راستا، زاویه ۹۰ درجه نسبت به دوربین' },
    { key: 'right', label: 'پهلوی راست (Right Side)', cue: 'زاویه دید نیم‌رخ، وضعیت ستون فقرات و شکم' },
  ]

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex flex-col justify-end md:justify-center items-center p-0 md:p-4 select-none font-sans text-start" dir="rtl">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="w-full max-w-xl bg-[var(--surface)] border border-[var(--sep)] rounded-t-3xl md:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="p-4 border-b border-[var(--sep)] flex items-center justify-between bg-gradient-to-r from-emerald-500/10 via-[var(--surface)] to-blue-500/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg border border-emerald-500/30">
              📋
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                  ارزیابی هفتگی هوشمند (Weekly Check-in)
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                  ارسال به مربی
                </span>
              </div>
              <p className="text-xs text-[var(--label-2)] m-0 mt-0.5">
                مربی ناظر: {coachName} • بررسی فیگور ۴ جهت، خواب، انرژی و سلامت مفاصل
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={close}
            className="w-8 h-8 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Stepper Progress Indicator */}
        <div className="px-5 py-2.5 bg-[var(--surface-2)] border-b border-[var(--sep)] flex items-center justify-between text-xs font-bold text-[var(--label-2)]">
          {[
            { s: 1, title: 'عکس فیگور ۴ جهت' },
            { s: 2, title: 'وزن، خواب و انرژی' },
            { s: 3, title: 'پایش درد مفاصل' },
            { s: 4, title: 'پایبندی و یادداشت' },
          ].map(it => {
            const isDone = step > it.s
            const isCurr = step === it.s
            return (
              <div
                key={it.s}
                onClick={() => setStep(it.s)}
                className={`flex items-center gap-1.5 cursor-pointer transition-all ${
                  isCurr ? 'text-emerald-600 dark:text-emerald-400 font-black' : isDone ? 'text-[var(--label)]' : 'opacity-50'
                }`}
              >
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                  isCurr ? 'bg-emerald-600 text-white' : isDone ? 'bg-emerald-500/20 text-emerald-600' : 'bg-black/10 dark:bg-white/10'
                }`}>
                  {isDone ? '✓' : toPersianDigits(it.s)}
                </div>
                <span className="hidden sm:inline text-[11px]">{it.title}</span>
              </div>
            )
          })}
        </div>

        {/* Scrollable Form Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4 text-xs">
          {successMessage ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-600 flex items-center justify-center text-3xl mx-auto border border-emerald-500/30 animate-bounce">
                ✓
              </div>
              <h3 className="text-base font-black text-[var(--label)] m-0">{successMessage}</h3>
              <p className="text-xs text-[var(--label-3)]">مربی پس از بررسی عکس‌ها و شاخص‌ها، برنامه شما را تایید یا به‌روزرسانی می‌کند.</p>
            </div>
          ) : (
            <>
              {/* Step 1: 4-Angle Physique Photos */}
              {step === 1 && (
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
                          className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-between space-y-2 relative"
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
                            <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-black/20 border border-[var(--sep)] group">
                              <img src={currentImg} alt={angle.label} className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => setPhotos(p => ({ ...p, [angle.key]: null }))}
                                className="absolute top-1.5 start-1.5 p-1 rounded-lg bg-black/60 text-white hover:bg-rose-600 transition-colors"
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <label className="aspect-[3/4] rounded-xl border-2 border-dashed border-[var(--sep)] hover:border-emerald-500/50 bg-[var(--surface)] flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors p-2 text-center">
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

              {/* Step 2: Weight, Sleep & Daily Energy */}
              {step === 2 && (
                <div className="space-y-4">
                  {/* Fasting Weight */}
                  <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="font-black text-xs text-[var(--label)]">
                        وزن ناشتای امروز (Fasting Bodyweight):
                      </label>
                      <span className="text-[10px] text-[var(--label-3)]">
                        وزن ثبت‌شده قبلی: {toPersianDigits(lastWeight)} kg
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="0.1"
                        value={fastingWeight}
                        onChange={e => setFastingWeight(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-sm font-mono font-bold text-[var(--label)] focus:outline-none focus:border-emerald-500"
                        placeholder="78.5"
                      />
                      <span className="text-xs font-bold text-[var(--label-2)]">کیلوگرم</span>
                    </div>
                  </div>

                  {/* Sleep Duration & Quality */}
                  <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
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
                        کیفیت خواب و احساس سرزندگی صبحگاهی:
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
                                : 'bg-[var(--surface)] border-[var(--sep)] text-[var(--label-2)]'
                            }`}
                          >
                            <span className="text-base">{sq.icon}</span>
                            <span className="text-[10.5px]">{sq.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Energy & Recovery Rating */}
                  <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label className="font-black text-xs text-[var(--label)]">
                        سطح انرژی و آمادگی بدنی حین تمرینات (۱ تا ۵):
                      </label>
                      <span className="font-mono font-bold text-amber-500 text-sm">
                        {'★'.repeat(energyLevel)}{'☆'.repeat(5 - energyLevel)}
                      </span>
                    </div>

                    <div className="grid grid-cols-5 gap-1.5 text-center">
                      {[1, 2, 3, 4, 5].map(lvl => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setEnergyLevel(lvl)}
                          className={`py-2 rounded-xl border font-bold text-xs cursor-pointer transition-all ${
                            energyLevel === lvl
                              ? 'bg-amber-500 text-stone-950 border-amber-500 shadow-2xs'
                              : 'bg-[var(--surface)] border-[var(--sep)] text-[var(--label-2)]'
                          }`}
                        >
                          {toPersianDigits(lvl)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Joint Pain & Musculoskeletal Health */}
              {step === 3 && (
                <div className="space-y-3.5">
                  <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between">
                    <div>
                      <span className="font-black text-xs text-[var(--label)] block">
                        آیا در این هفته احساس درد مفصل یا آسیب‌دیدگی داشته‌اید؟
                      </span>
                      <span className="text-[10.5px] text-[var(--label-3)]">
                        گزارش درد به مربی اجازه می‌دهد حرکات خطرزا را در برنامه جدید اصلاح کند.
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
                                  : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)]'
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
                                              : 'bg-[var(--surface)] border border-[var(--sep)] text-[var(--label-2)]'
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
                                    className="w-full px-2.5 py-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[11px] text-[var(--label)] focus:outline-none"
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

              {/* Step 4: Adherence & Notes to Coach */}
              {step === 4 && (
                <div className="space-y-4">
                  {/* Diet Adherence */}
                  <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="font-black text-xs text-[var(--label)]">
                        درصد پایبندی به رژیم غذایی تجویزی مربی:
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
                  <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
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

                  {/* Personal Notes to Coach */}
                  <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
                    <label className="font-black text-xs text-[var(--label)] block">
                      پیام و توضیحات اختیاری شما به {coachName}:
                    </label>
                    <textarea
                      rows={3}
                      value={traineeNotes}
                      onChange={e => setTraineeNotes(e.target.value)}
                      placeholder="اگر احساس خستگی، ضعف در عضله خاص، یا درخواست تغییر در وعده یا حرکتی دارید، اینجا بنویسید..."
                      className="w-full p-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] focus:outline-none focus:border-emerald-500 resize-none leading-relaxed"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Modal Footer Controls */}
        {!successMessage && (
          <div className="p-4 border-t border-[var(--sep)] flex items-center justify-between bg-[var(--surface-1)]">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(s => s - 1)}
                className="px-4 py-2 rounded-xl border border-[var(--sep)] text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer"
              >
                مرحله قبل
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep(s => s + 1)}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <span>مرحله بعد</span>
                <Icon name="chevronLeft" size={12} />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmitCheckin}
                className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-md cursor-pointer disabled:opacity-50 inline-flex items-center gap-2"
              >
                <Icon name="send" size={13} />
                <span>{isSubmitting ? 'در حال ارسال فرم...' : 'ارسال نهایی به مربی'}</span>
              </button>
            )}
          </div>
        )}
      </motion.div>
    </div>
  )
}
