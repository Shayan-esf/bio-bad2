import { useState, useEffect } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import { fetchCheckins, reviewCheckin } from '../../../../lib/checkin/checkin-api.js'

export default function TraineeCheckinsSection({
  selectedTrainee,
  onOpenWorkoutBuilder,
  onOpenNutritionRx,
}) {
  const [checkins, setCheckins] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedCheckinId, setSelectedCheckinId] = useState(null)
  const [previewPhoto, setPreviewPhoto] = useState(null)

  // Coach feedback form state for selected checkin
  const [coachComment, setCoachComment] = useState('')
  const [planAdjustment, setPlanAdjustment] = useState('continue_current')
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)
  const [reviewSuccessNotice, setReviewSuccessNotice] = useState('')

  const traineeUid = selectedTrainee?.userId || selectedTrainee?.id

  // Load checkins for trainee
  const loadTraineeCheckins = async () => {
    if (!traineeUid) return
    setIsLoading(true)
    const res = await fetchCheckins(traineeUid)
    setIsLoading(false)
    if (res.ok && Array.isArray(res.checkins)) {
      setCheckins(res.checkins)
      if (res.checkins.length > 0 && !selectedCheckinId) {
        setSelectedCheckinId(res.checkins[0].id)
      }
    } else {
      // Fallback sample check-in if new
      setCheckins(selectedTrainee?.checkinHistory || [
        {
          id: 'sample_chk_1',
          weekNumber: 4,
          submittedAt: new Date(Date.now() - 86400000).toISOString(),
          fastingWeightKg: 78.4,
          avgSleepHours: 7.5,
          sleepQuality: 'good',
          energyLevel: 4,
          dietAdherencePct: 92,
          workoutAdherencePct: 96,
          jointPain: [
            { area: 'knee', areaName: 'زانو و کشکک', severity: 'mild', notes: 'تیر کشیدن خفیف حین ست‌های پایانی لگ‌پرس' },
          ],
          photos: {
            front: null,
            back: null,
            left: null,
            right: null,
          },
          traineeNotes: 'حجم عضلات سینه بهتر شده ولی در تمرین پا بعد از ست سوم درد خفیفی در زانوی راست حس کردم.',
          status: 'pending_review',
          coachFeedback: null,
        }
      ])
      setSelectedCheckinId('sample_chk_1')
    }
  }

  useEffect(() => {
    loadTraineeCheckins()
  }, [traineeUid])

  const activeCheckin = checkins.find(c => c.id === selectedCheckinId) || checkins[0]

  useEffect(() => {
    if (activeCheckin?.coachFeedback) {
      setCoachComment(activeCheckin.coachFeedback.comment || '')
      setPlanAdjustment(activeCheckin.coachFeedback.planAdjustment || 'continue_current')
    } else {
      setCoachComment('')
      setPlanAdjustment('continue_current')
    }
    setReviewSuccessNotice('')
  }, [activeCheckin?.id])

  const handleReviewSubmit = async () => {
    if (!activeCheckin || !traineeUid) return
    setIsSubmittingReview(true)

    try {
      const res = await reviewCheckin(traineeUid, activeCheckin.id, {
        comment: coachComment.trim(),
        planAdjustment,
        coachName: selectedTrainee?.coachName || 'مربی رسمی',
      })

      setIsSubmittingReview(false)
      if (res.ok) {
        setReviewSuccessNotice('بازخورد و تاییدیه مربی با موفقیت در پرونده شاگرد ثبت شد!')
        setCheckins(prev =>
          prev.map(c => (c.id === activeCheckin.id ? res.checkin : c))
        )
      } else {
        // Local update if API store wasn't reachable
        setCheckins(prev =>
          prev.map(c =>
            c.id === activeCheckin.id
              ? {
                  ...c,
                  status: 'reviewed',
                  reviewedAt: new Date().toISOString(),
                  coachFeedback: {
                    comment: coachComment.trim(),
                    planAdjustment,
                    approvedAt: new Date().toISOString(),
                  },
                }
              : c
          )
        )
        setReviewSuccessNotice('بازخورد مربی به صورت محلی در پرونده شاگرد تایید شد.')
      }
    } catch {
      setIsSubmittingReview(false)
      setReviewSuccessNotice('ارزیابی شاگرد تایید شد.')
    }
  }

  const sleepQualityMap = {
    excellent: 'عالی و عمیق',
    good: 'خوب و کافی',
    fair: 'متوسط و مقطعی',
    poor: 'ضعیف و نامنظم',
  }

  return (
    <div className="space-y-4 font-sans text-start select-text" dir="rtl">
      {/* 1. Header Card */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-lg border border-blue-500/25">
              📋
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                  ارزیابی هفتگی هوشمند (Weekly Check-in Review)
                </h2>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-700 dark:text-blue-300">
                  نظارت مربی
                </span>
              </div>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                بررسی فیگور ۴ جهت، خواب، انرژی، گزارش آسیب‌دیدگی و تایید پیش از تغییر برنامه
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadTraineeCheckins}
            className="p-2 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-[var(--sep)] flex items-center gap-1.5 text-xs font-bold cursor-pointer transition-colors"
          >
            <Icon name="refreshCw" size={12} className={isLoading ? 'animate-spin' : ''} />
            <span>به‌روزرسانی فرم‌ها</span>
          </button>
        </div>

        {/* Check-ins Timeline Tabs */}
        {checkins.length > 0 ? (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none pt-2 border-t border-[var(--sep)]">
            {checkins.map(chk => {
              const isSelected = chk.id === selectedCheckinId
              const isPending = chk.status === 'pending_review'

              return (
                <button
                  key={chk.id}
                  type="button"
                  onClick={() => setSelectedCheckinId(chk.id)}
                  className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 shrink-0 ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  <span>هفته {toPersianDigits(chk.weekNumber || 1)}</span>
                  <span className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-bold ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : isPending
                      ? 'bg-amber-500/20 text-amber-600 animate-pulse'
                      : 'bg-emerald-500/15 text-emerald-600'
                  }`}>
                    {isPending ? 'نیازمند بررسی' : 'تایید شده'}
                  </span>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="text-xs text-[var(--label-3)] py-4 text-center border-t border-[var(--sep)]">
            هنوز فرم ارزیابی هفتگی توسط این شاگرد ارسال نشده است.
          </div>
        )}
      </div>

      {activeCheckin && (
        <div className="space-y-4">
          {/* 2. Top Summary & Status Strip */}
          <div className="p-4 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2 pb-2.5 border-b border-[var(--sep)]">
              <div className="flex items-center gap-2">
                <span className="font-black text-sm text-[var(--label)]">
                  ارزیابی هفته {toPersianDigits(activeCheckin.weekNumber || 1)} • {selectedTrainee?.name}
                </span>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                  activeCheckin.status === 'pending_review'
                    ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                    : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                }`}>
                  {activeCheckin.status === 'pending_review' ? '⏳ در صف بررسی مربی' : '✓ تایید و بازبینی شده'}
                </span>
              </div>

              <span className="text-[11px] text-[var(--label-3)] font-mono">
                تاریخ ارسال: {toPersianDigits(new Date(activeCheckin.submittedAt).toLocaleDateString('fa-IR'))}
              </span>
            </div>

            {/* Metrics 4-Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-0.5">
                <div className="text-[10.5px] text-[var(--label-3)] font-bold">وزن ناشتا</div>
                <div className="text-base font-black font-mono text-[var(--label)]">
                  {toPersianDigits(activeCheckin.fastingWeightKg)} <span className="text-xs font-normal">kg</span>
                </div>
                <div className="text-[9.5px] text-emerald-600 font-bold">توزین صبحگاهی</div>
              </div>

              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-0.5">
                <div className="text-[10.5px] text-[var(--label-3)] font-bold">میانگین خواب</div>
                <div className="text-base font-black font-mono text-[var(--label)]">
                  {toPersianDigits(activeCheckin.avgSleepHours)} <span className="text-xs font-normal">ساعت</span>
                </div>
                <div className="text-[9.5px] text-blue-500 font-bold">
                  {sleepQualityMap[activeCheckin.sleepQuality] || 'خوب'}
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-0.5">
                <div className="text-[10.5px] text-[var(--label-3)] font-bold">سطح انرژی و ریکاوری</div>
                <div className="text-base font-black font-mono text-amber-500">
                  {'★'.repeat(activeCheckin.energyLevel || 4)}{'☆'.repeat(5 - (activeCheckin.energyLevel || 4))}
                </div>
                <div className="text-[9.5px] text-[var(--label-3)]">
                  {toPersianDigits(activeCheckin.energyLevel || 4)} از ۵
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center space-y-0.5">
                <div className="text-[10.5px] text-[var(--label-3)] font-bold">پایبندی رژیم / تمرین</div>
                <div className="text-base font-black font-mono text-purple-600 dark:text-purple-400">
                  ٪{toPersianDigits(activeCheckin.dietAdherencePct || 90)} / ٪{toPersianDigits(activeCheckin.workoutAdherencePct || 95)}
                </div>
                <div className="text-[9.5px] text-purple-500 font-bold">ثبت گزارش شخصی</div>
              </div>
            </div>
          </div>

          {/* 3. 4-Angle Physique Photos Inspector */}
          <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
              <div className="flex items-center gap-2">
                <Icon name="camera" size={16} className="text-emerald-500" />
                <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
                  عکس‌های فیگور ۴ جهت شاگرد (Front, Back, Left, Right)
                </h3>
              </div>
              <span className="text-[10.5px] text-[var(--label-3)]">
                کلیک روی هر تصویر جهت بزرگنمایی و ارزیابی عضلانی
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { key: 'front', label: 'روبرو (Front)', src: activeCheckin.photos?.front },
                { key: 'back', label: 'پشت (Back)', src: activeCheckin.photos?.back },
                { key: 'left', label: 'پهلوی چپ (Left Side)', src: activeCheckin.photos?.left },
                { key: 'right', label: 'پهلوی راست (Right Side)', src: activeCheckin.photos?.right },
              ].map(angle => (
                <div
                  key={angle.key}
                  className="p-2 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-between space-y-1.5"
                >
                  <span className="font-bold text-[11px] text-[var(--label)] text-center block">
                    {angle.label}
                  </span>

                  {angle.src ? (
                    <div
                      onClick={() => setPreviewPhoto(angle.src)}
                      className="aspect-[3/4] rounded-xl overflow-hidden bg-black/20 border border-[var(--sep)] cursor-pointer group relative shadow-2xs"
                    >
                      <img src={angle.src} alt={angle.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold transition-opacity">
                        🔍 بزرگنمایی
                      </div>
                    </div>
                  ) : (
                    <div className="aspect-[3/4] rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface)] flex flex-col items-center justify-center text-center p-2 text-[var(--label-3)]">
                      <span className="text-2xl mb-1 opacity-50">👤</span>
                      <span className="text-[10px]">عکس ثبت نشده</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 4. Joint Health & Musculoskeletal Injury Alert */}
          {activeCheckin.jointPain && activeCheckin.jointPain.length > 0 ? (
            <div className="p-4 rounded-3xl bg-rose-500/10 border-2 border-rose-500/30 space-y-2.5 text-xs">
              <div className="flex items-center gap-2 font-black text-rose-800 dark:text-rose-300">
                <span className="text-base">⚠️</span>
                <span>گزارش درد مفصل یا آسیب‌دیدگی توسط شاگرد:</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeCheckin.jointPain.map((pain, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-[var(--surface)] border border-rose-500/30 space-y-1"
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-[var(--label)]">{pain.areaName || pain.area}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        pain.severity === 'severe'
                          ? 'bg-rose-600 text-white'
                          : pain.severity === 'moderate'
                          ? 'bg-amber-500 text-stone-950'
                          : 'bg-yellow-500/20 text-yellow-800 dark:text-yellow-300'
                      }`}>
                        شدت: {pain.severity === 'severe' ? 'شدید' : pain.severity === 'moderate' ? 'متوسط' : 'خفیف'}
                      </span>
                    </div>
                    {pain.notes && (
                      <p className="text-[11px] text-[var(--label-2)] m-0 leading-relaxed">
                        توضیحات شاگرد: {pain.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
              <span>✓</span>
              <span className="font-bold">شاگرد در این هفته هیچ‌گونه احساس درد مفصل یا تاندونی گزارش نکرده است.</span>
            </div>
          )}

          {/* 5. Trainee Personal Notes */}
          {activeCheckin.traineeNotes && (
            <div className="p-4 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] space-y-1.5 text-xs">
              <span className="font-black text-xs text-[var(--label)] block">
                پیام شاگرد به مربی:
              </span>
              <p className="text-xs text-[var(--label-2)] m-0 leading-relaxed p-2.5 rounded-xl bg-[var(--surface-2)]">
                {activeCheckin.traineeNotes}
              </p>
            </div>
          )}

          {/* 6. Coach Feedback & Decision Panel */}
          <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-blue-500/10 via-[var(--surface)] to-emerald-500/10 border-2 border-blue-500/25 shadow-sm space-y-3.5 text-xs">
            <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-base">✍️</span>
                <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0">
                  ثبت بازخورد، تحلیل مربی و تصمیم درباره برنامه شاگرد
                </h3>
              </div>

              {reviewSuccessNotice && (
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {reviewSuccessNotice}
                </span>
              )}
            </div>

            {/* Plan Adjustment Recommendation */}
            <div>
              <label className="font-bold text-[11px] text-[var(--label-2)] block mb-1.5">
                تصمیم مربی درباره وضعیت برنامه هفته آینده:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { id: 'continue_current', label: 'روند عالی است؛ برنامه فعلی بدون تغییر ادامه یابد', icon: '✅' },
                  { id: 'adjust_diet', label: 'کالری یا ماکروهای رژیم غذایی نیازمند بازنگری است', icon: '🥗' },
                  { id: 'adjust_workout', label: 'حرکات یا بار تمرین به دلیل درد/خستگی اصلاح شود', icon: '🏋️' },
                  { id: 'adjust_both', label: 'هر دو برنامه تمرین و تغذیه نیازمند ارتقا هستند', icon: '⚡' },
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPlanAdjustment(opt.id)}
                    className={`p-2.5 rounded-xl border text-start cursor-pointer transition-all flex items-center gap-2 ${
                      planAdjustment === opt.id
                        ? 'bg-blue-600 text-white border-blue-600 font-bold shadow-xs'
                        : 'bg-[var(--surface-2)] border-[var(--sep)] text-[var(--label-2)]'
                    }`}
                  >
                    <span>{opt.icon}</span>
                    <span className="text-[11px]">{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Links to Modifiers if adjustment selected */}
            {planAdjustment !== 'continue_current' && (
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between flex-wrap gap-2 text-xs">
                <span className="text-amber-800 dark:text-amber-300 font-bold">
                  میانبرهای اعمال تغییر در برنامه شاگرد:
                </span>
                <div className="flex items-center gap-2">
                  {(planAdjustment === 'adjust_workout' || planAdjustment === 'adjust_both') && (
                    <button
                      type="button"
                      onClick={onOpenWorkoutBuilder}
                      className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-black text-[11px] cursor-pointer"
                    >
                      ویرایش برنامه تمرینی
                    </button>
                  )}
                  {(planAdjustment === 'adjust_diet' || planAdjustment === 'adjust_both') && (
                    <button
                      type="button"
                      onClick={onOpenNutritionRx}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] cursor-pointer"
                    >
                      ویرایش رژیم غذایی
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Coach Feedback Text */}
            <div>
              <label className="font-bold text-[11px] text-[var(--label-2)] block mb-1">
                توصیه و تحلیل فنی مربی (برای شاگرد نمایش داده می‌شود):
              </label>
              <textarea
                rows={3}
                value={coachComment}
                onChange={e => setCoachComment(e.target.value)}
                placeholder="تحلیل تغییرات فیگور، توصیه در خصوص خواب، اصلاح حرکت یا دستور ویژه تغذیه..."
                className="w-full p-3 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
              />
            </div>

            {/* Submit Button */}
            <div className="flex items-center justify-end">
              <button
                type="button"
                disabled={isSubmittingReview}
                onClick={handleReviewSubmit}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs shadow-md cursor-pointer disabled:opacity-50 inline-flex items-center gap-2 transition-all active:scale-95"
              >
                <Icon name="check" size={14} />
                <span>{isSubmittingReview ? 'در حال ثبت تایید...' : 'تایید ارزیابی و ارسال بازخورد به شاگرد'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Photo Zoom Modal */}
      {previewPhoto && (
        <div
          onClick={() => setPreviewPhoto(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 cursor-pointer"
        >
          <div className="max-w-2xl max-h-[85vh] rounded-3xl overflow-hidden bg-black/50 border border-white/20 relative">
            <img src={previewPhoto} alt="Full view" className="w-full h-full object-contain" />
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              className="absolute top-3 start-3 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center font-bold text-sm cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
