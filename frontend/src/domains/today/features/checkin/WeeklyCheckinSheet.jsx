import { useState, useMemo, useEffect } from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { submitCheckin, fetchCheckins } from '../../../../lib/checkin/checkin-api.js'

const JOINT_AREAS = [
  { id: 'knee', name: 'زانو' },
  { id: 'lower_back', name: 'کمر و فیله' },
  { id: 'shoulder', name: 'سرشانه' },
  { id: 'wrist', name: 'مچ دست' },
  { id: 'elbow', name: 'آرنج' },
  { id: 'neck', name: 'گردن' },
]

const QUICK_TAGS = [
  'افزایش توان در وزنه‌ها',
  'پایبندی ۱۰۰٪ به رژیم',
  'خستگی عضلانی زیاد',
  'افت انرژی در اواخر تمرین',
  'کیفیت خواب عالی',
  'نیاز به تغییر روز استراحت',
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
  const [currentCheckin, setCurrentCheckin] = useState(existingCheckin)
  const [directive, setDirective] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState(null)

  // Mode: 'overview' (اطلاع‌رسانی وضعیت و ابلاغیه) | 'quick_action' (اقدامات کوتاه و ثبت سریع)
  const [activeTab, setActiveTab] = useState(
    existingCheckin && (existingCheckin.status === 'pending_review' || existingCheckin.status === 'reviewed')
      ? 'overview'
      : 'quick_action'
  )

  // Load directive and checkins
  useEffect(() => {
    let unmounted = false
    const load = async () => {
      const res = await fetchCheckins()
      if (!unmounted && res.ok) {
        if (res.directive) setDirective(res.directive)
        if (Array.isArray(res.checkins) && res.checkins.length > 0 && !currentCheckin) {
          setCurrentCheckin(res.checkins[0])
        }
      }
    }
    load()
    return () => { unmounted = true }
  }, [])

  // Biometrics & inputs
  const defaultWeight = useMemo(() => {
    if (Array.isArray(S?.bodyweight) && S.bodyweight.length > 0) {
      return S.bodyweight[0]?.w || 80
    }
    return S?.profile?.weightKg || 80
  }, [S?.bodyweight, S?.profile?.weightKg])

  const [weight, setWeight] = useState(Number(defaultWeight))
  const [energyLevel, setEnergyLevel] = useState(4) // 5: عالی, 4: خوب, 2: خسته
  const [hasJointPain, setHasJointPain] = useState(false)
  const [selectedJoints, setSelectedJoints] = useState([])
  const [jointNote, setJointNote] = useState('')
  const [traineeNote, setTraineeNote] = useState('')
  const [photos, setPhotos] = useState({
    front: null,
    back: null,
    left: null,
    right: null,
  })

  // Photo upload handler
  const handlePhotoUpload = (angleKey, e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setPhotos(prev => ({ ...prev, [angleKey]: reader.result }))
    }
    reader.readAsDataURL(file)
  }

  const removePhoto = (angleKey, e) => {
    e.stopPropagation()
    setPhotos(prev => ({ ...prev, [angleKey]: null }))
  }

  const toggleJoint = id => {
    setSelectedJoints(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const addQuickTag = tag => {
    if (traineeNote.includes(tag)) return
    setTraineeNote(prev => (prev ? `${prev} • ${tag}` : tag))
  }

  // Submit check-in
  const handleSubmit = async () => {
    setIsSubmitting(true)
    const formattedJoints = hasJointPain
      ? selectedJoints.map(id => {
          const areaObj = JOINT_AREAS.find(j => j.id === id)
          return {
            area: id,
            areaName: areaObj?.name || id,
            severity: 'moderate',
            notes: jointNote.trim(),
          }
        })
      : []

    const payload = {
      coachId: coachId || S?.profile?.dedicatedCoachId || '',
      coachName: coachName || S?.profile?.dedicatedCoachName || 'استاد امینی',
      userName: user?.name || S?.profile?.name || 'ورزشکار',
      fastingWeightKg: Number(weight) || defaultWeight,
      avgSleepHours: 7.5,
      sleepQuality: energyLevel >= 4 ? 'good' : 'fair',
      energyLevel,
      stressLevel: 2,
      dietAdherencePct: 92,
      workoutAdherencePct: 95,
      jointPain: formattedJoints,
      photos,
      traineeNotes: traineeNote.trim(),
      tasksCompleted: ['t_metrics', 't_photos', 't_sleep'],
      submittedAt: new Date().toISOString(),
    }

    try {
      const res = await submitCheckin(payload)
      setIsSubmitting(false)
      if (res.ok) {
        setSuccessMessage('ارزیابی هفتگی با موفقیت برای مربی ارسال شد.')
        setCurrentCheckin(res.checkin)
        onCheckinSuccess?.(res.checkin)
        setTimeout(() => {
          setActiveTab('overview')
          setSuccessMessage(null)
        }, 1500)
      } else {
        alert(`خطا در ثبت: ${res.error || 'عدم دسترسی'}`)
      }
    } catch (err) {
      setIsSubmitting(false)
      alert(`خطا در ارتباط با سرور: ${err.message}`)
    }
  }

  const photoAngleLabels = [
    { key: 'front', label: 'روبرو' },
    { key: 'back', label: 'پشت' },
    { key: 'left', label: 'پهلوی چپ' },
    { key: 'right', label: 'پهلوی راست' },
  ]

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col text-start select-none font-sans" dir="rtl">
      {/* 1. Header */}
      <div className="pb-3 border-b border-[var(--sep)] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-base border border-emerald-500/20 shrink-0">
            📋
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black text-[var(--label)] m-0">
                ارزیابی هفتگی هوشمند
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                مربی: {coachName}
              </span>
            </div>
            <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
              اطلاع‌رسانی وضعیت، ابلاغیه مربی و اقدامات سریع
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer transition-colors shrink-0"
        >
          ✕
        </button>
      </div>

      {/* 2. Top Segmented Switcher (اطلاع‌رسانی vs اقدامات سریع) */}
      <div className="pt-3 pb-2">
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs font-black'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <span>📢</span>
            <span>اطلاع‌رسانی و وضعیت</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('quick_action')}
            className={`py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'quick_action'
                ? 'bg-emerald-600 text-white shadow-xs font-black'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <span>⚡</span>
            <span>اقدامات سریع</span>
          </button>
        </div>
      </div>

      {/* 3. Tab Contents */}
      {activeTab === 'overview' ? (
        /* SECTION: اطلاع‌رسانی وضعیت و ابلاغیه مربی */
        <div className="py-2 space-y-3">
          {/* Status Banner */}
          {currentCheckin ? (
            <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
              currentCheckin.status === 'reviewed'
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-900 dark:text-emerald-200'
                : 'bg-amber-500/10 border-amber-500/25 text-amber-900 dark:text-amber-200'
            }`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-xl shrink-0">
                  {currentCheckin.status === 'reviewed' ? '✅' : '⏳'}
                </span>
                <div className="min-w-0">
                  <span className="font-black text-xs block">
                    {currentCheckin.status === 'reviewed'
                      ? `ارزیابی هفته ${toPersianDigits(currentCheckin.weekNumber || 1)} تایید شد`
                      : `ارزیابی هفته ${toPersianDigits(currentCheckin.weekNumber || 1)} در صف بررسی`}
                  </span>
                  <span className="text-[10.5px] opacity-80 block truncate">
                    {currentCheckin.submittedAt
                      ? `ثبت شده در: ${toPersianDigits(new Date(currentCheckin.submittedAt).toLocaleDateString('fa-IR'))}`
                      : 'ارسال شده برای مربی'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('quick_action')}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] shrink-0 cursor-pointer shadow-xs"
              >
                ثبت ارزیابی جدید
              </button>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-between gap-3 text-blue-900 dark:text-blue-200">
              <div className="flex items-center gap-2">
                <span className="text-lg">ℹ️</span>
                <span className="text-xs font-bold">ارزیابی این هفته هنوز ثبت نشده است.</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('quick_action')}
                className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold text-[11px] shrink-0"
              >
                شروع ثبت
              </button>
            </div>
          )}

          {/* Coach's Feedback (if reviewed) */}
          {currentCheckin?.coachFeedback && (
            <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-black text-xs text-emerald-600 dark:text-emerald-400">
                  بازخورد مربی ({coachName}):
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  {currentCheckin.coachFeedback.planAdjustment === 'adjust_workout'
                    ? 'اصلاح برنامه تمرین'
                    : currentCheckin.coachFeedback.planAdjustment === 'adjust_diet'
                    ? 'اصلاح رژیم غذایی'
                    : currentCheckin.coachFeedback.planAdjustment === 'adjust_both'
                    ? 'اصلاح تمرین و رژیم'
                    : 'ادامه برنامه فعلی'}
                </span>
              </div>
              <p className="text-xs text-[var(--label)] leading-relaxed m-0">
                {currentCheckin.coachFeedback.comment || 'برنامه و پیشرفت شما مورد تایید مربی قرار گرفت.'}
              </p>
            </div>
          )}

          {/* Coach Weekly Directive / Announcement Card */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-[var(--surface-2)] to-teal-500/5 border border-emerald-500/20 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-base">📢</span>
              <span className="font-black text-xs text-emerald-800 dark:text-emerald-300">
                ابلاغیه این هفته مربی:
              </span>
            </div>
            <p className="text-xs text-[var(--label)] leading-relaxed m-0">
              {directive?.message ||
                'لطفاً وزن ناشتای اول صبح جمعه و عکس‌های ۴ جهت را با نور یکنواخت ارسال کنید تا در صورت نیاز بار تمرینی و کالری رژیم به‌روزرسانی شود.'}
            </p>

            {directive?.requiredTasks && directive.requiredTasks.length > 0 && (
              <div className="pt-1.5 border-t border-black/5 dark:border-white/5 flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] text-[var(--label-3)] font-bold">تسک‌های الزامی:</span>
                {directive.requiredTasks.map(t => (
                  <span
                    key={t}
                    className="text-[9.5px] font-bold px-2 py-0.5 rounded-md bg-[var(--surface)] border border-[var(--sep)] text-[var(--label-2)]"
                  >
                    {t === 't_photos' ? '📸 عکس ۴ جهته' : t === 't_metrics' ? '⚖️ وزن ناشتا' : t === 't_joints' ? '🩺 درد مفاصل' : '💤 خواب'}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Latest Recorded Metrics Chips */}
          {currentCheckin && (
            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="p-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <span className="text-[10px] text-[var(--label-3)] block">آخرین وزن</span>
                <span className="font-mono font-black text-xs text-[var(--label)] mt-0.5 block">
                  {toPersianDigits(currentCheckin.fastingWeightKg || 0)} kg
                </span>
              </div>
              <div className="p-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <span className="text-[10px] text-[var(--label-3)] block">کیفیت خواب</span>
                <span className="font-bold text-xs text-blue-600 mt-0.5 block">
                  {currentCheckin.sleepQuality === 'excellent' ? 'عالی' : 'خوب'}
                </span>
              </div>
              <div className="p-2.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
                <span className="text-[10px] text-[var(--label-3)] block">پایبندی</span>
                <span className="font-mono font-black text-xs text-emerald-600 mt-0.5 block">
                  ٪{toPersianDigits(currentCheckin.workoutAdherencePct || 95)}
                </span>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* SECTION: اقدامات کوتاه (Zero Clutter Fast Action Form) */
        <div className="py-2 space-y-3.5 text-xs">
          {successMessage ? (
            <div className="py-8 text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-600 flex items-center justify-center text-xl mx-auto border border-emerald-500/30">
                ✓
              </div>
              <h3 className="text-sm font-black text-[var(--label)] m-0">{successMessage}</h3>
              <p className="text-[11px] text-[var(--label-3)]">در حال بازگشت به نمای وضعیت...</p>
            </div>
          ) : (
            <>
              {/* Action 1: وزن ناشتا */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-xs text-[var(--label)] block">
                    ۱. ثبت وزن ناشتا
                  </span>
                  <span className="text-[10.5px] text-[var(--label-3)] block">
                    اول صبح پس از تخلیه و پیش از صبحانه
                  </span>
                </div>

                <div className="flex items-center gap-1.5 bg-[var(--surface)] p-1 rounded-xl border border-[var(--sep)]">
                  <button
                    type="button"
                    onClick={() => setWeight(w => Number((w - 0.2).toFixed(1)))}
                    className="w-7 h-7 rounded-lg bg-[var(--surface-2)] font-black text-sm flex items-center justify-center cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 active:scale-95"
                  >
                    -
                  </button>

                  <div className="flex items-center px-1 font-mono font-black text-sm text-[var(--label)]">
                    <span>{toPersianDigits(weight)}</span>
                    <span className="text-[10px] text-[var(--label-3)] mr-1 font-sans">kg</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setWeight(w => Number((w + 0.2).toFixed(1)))}
                    className="w-7 h-7 rounded-lg bg-[var(--surface-2)] font-black text-sm flex items-center justify-center cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 active:scale-95"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action 2: عکس‌های وضعیت (۴ کاشی مینیمال) */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[var(--label)]">
                    ۲. عکس‌های فیگور ۴ جهت (اختیاری)
                  </span>
                  <span className="text-[10px] text-[var(--label-3)]">نور یکنواخت</span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {photoAngleLabels.map(angle => {
                    const img = photos[angle.key]
                    return (
                      <label
                        key={angle.key}
                        className={`aspect-[3/4] rounded-xl border flex flex-col items-center justify-center relative overflow-hidden cursor-pointer transition-all ${
                          img
                            ? 'border-emerald-500/40 bg-black/5'
                            : 'border-dashed border-[var(--sep)] bg-[var(--surface)] hover:border-emerald-500/40'
                        }`}
                      >
                        <input
                          type="file"
                          accept="image/*"
                          onChange={e => handlePhotoUpload(angle.key, e)}
                          className="hidden"
                        />
                        {img ? (
                          <>
                            <img src={img} alt={angle.label} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={e => removePhoto(angle.key, e)}
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-[10px] flex items-center justify-center cursor-pointer"
                            >
                              ✕
                            </button>
                          </>
                        ) : (
                          <div className="text-center p-1">
                            <span className="text-base opacity-40 block mb-0.5">📷</span>
                            <span className="text-[9.5px] font-bold text-[var(--label-3)] block truncate">
                              {angle.label}
                            </span>
                          </div>
                        )}
                      </label>
                    )
                  })}
                </div>
              </div>

              {/* Action 3: حس عمومی و ریکاوری */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
                <span className="font-bold text-xs text-[var(--label)] block">
                  ۳. سطح انرژی و ریکاوری این هفته
                </span>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { level: 5, label: 'عالی و پرانرژی', icon: '⚡' },
                    { level: 4, label: 'خوب و نرمال', icon: '🙂' },
                    { level: 2, label: 'خسته یا بی‌خواب', icon: '🥱' },
                  ].map(it => (
                    <button
                      key={it.level}
                      type="button"
                      onClick={() => setEnergyLevel(it.level)}
                      className={`py-2 px-2 rounded-xl text-center cursor-pointer transition-all border flex flex-col items-center gap-1 ${
                        energyLevel === it.level
                          ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-xs'
                          : 'bg-[var(--surface)] border-[var(--sep)] text-[var(--label-2)]'
                      }`}
                    >
                      <span className="text-sm">{it.icon}</span>
                      <span className="text-[10px]">{it.label}</span>
                    </button>
                  ))}
                </div>

                {/* Optional Joint Pain Toggle */}
                <div className="pt-2 border-t border-[var(--sep)]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasJointPain}
                      onChange={e => setHasJointPain(e.target.checked)}
                      className="rounded accent-emerald-600 cursor-pointer"
                    />
                    <span className="text-[11px] font-bold text-[var(--label)]">
                      آسیب یا درد مفصلی حین تمرین داشتم
                    </span>
                  </label>

                  {hasJointPain && (
                    <div className="mt-2 space-y-2 p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)]">
                      <div className="flex flex-wrap gap-1.5">
                        {JOINT_AREAS.map(j => {
                          const isSel = selectedJoints.includes(j.id)
                          return (
                            <button
                              key={j.id}
                              type="button"
                              onClick={() => toggleJoint(j.id)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                                isSel
                                  ? 'bg-rose-500 text-white'
                                  : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                              }`}
                            >
                              {j.name}
                            </button>
                          )
                        })}
                      </div>
                      <input
                        type="text"
                        value={jointNote}
                        onChange={e => setJointNote(e.target.value)}
                        placeholder="توضیح کوتاه درد (مثلاً تیر کشیدن زانو در اسکوات)..."
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Action 4: یادداشت کوتاه برای مربی */}
              <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
                <span className="font-bold text-xs text-[var(--label)] block">
                  ۴. یادداشت کوتاه یا سوال از مربی
                </span>

                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TAGS.slice(0, 4).map(tag => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => addQuickTag(tag)}
                      className="text-[9.5px] font-bold px-2 py-0.5 rounded-md bg-[var(--surface)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--sep)] text-[var(--label-2)] cursor-pointer"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>

                <textarea
                  value={traineeNote}
                  onChange={e => setTraineeNote(e.target.value)}
                  placeholder="نکات خاص این هفته برای مربی..."
                  rows={2}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] resize-none outline-none focus:border-emerald-500"
                />
              </div>

              {/* Submit Button */}
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white font-black text-xs cursor-pointer shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Icon name="refreshCw" size={14} className="animate-spin" />
                    <span>در حال ارسال برای مربی...</span>
                  </>
                ) : (
                  <>
                    <span>📤</span>
                    <span>ارسال نهایی ارزیابی به مربی ({coachName})</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
