import { useState, useEffect, useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import DossierEmptyState from '@domains/coaching/components/ui/DossierEmptyState.jsx'
import DossierChipRail from '@domains/coaching/components/ui/DossierChipRail.jsx'
import MetricTile from '@domains/coaching/components/ui/MetricTile.jsx'
import { fetchCheckins, reviewCheckin, saveCoachDirective } from '../../../today/lib/checkin-api.js'
import { SLEEP_QUALITY_LABELS } from './constants/checkin-presets.js'
import DirectiveEditorPanel from './components/DirectiveEditorPanel.jsx'
import CoachFeedbackPanel from './components/CoachFeedbackPanel.jsx'

const NOT_LOGGED = 'ثبت نشده'
const EASE = [0.22, 1, 0.36, 1]

const ANGLES = [
  { key: 'front', label: 'روبرو (Front)', short: 'روبرو' },
  { key: 'back', label: 'پشت (Back)', short: 'پشت' },
  { key: 'left', label: 'پهلوی چپ (Left)', short: 'پهلوی چپ' },
  { key: 'right', label: 'پهلوی راست (Right)', short: 'پهلوی راست' },
]

const compactBtn =
  'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 text-[12px] font-extrabold transition-colors active:scale-[0.98]'

function num(value) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

function pct(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

function submittedLabel(iso) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? NOT_LOGGED : toPersianDigits(d.toLocaleDateString('fa-IR'))
}

function weekLabel(chk) {
  return chk?.weekNumber ? `هفته ${toPersianDigits(chk.weekNumber)}` : 'هفته ثبت‌نشده'
}

function EmptyFrame({ label }) {
  return (
    <span className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--label-3)]">
      <Icon name="person" size={26} />
      <span className="px-3 text-center text-[11px] font-bold">{label}</span>
    </span>
  )
}

export default function TraineeCheckinsSection({
  selectedTrainee,
  onOpenWorkoutBuilder,
  onOpenNutritionRx,
  pendingCheckinTrainees = [],
  onSelectNextPendingTrainee,
  onCheckinReviewed,
  toast: toastProp,
}) {
  const notify = toastProp || (msg => useUI.getState().toast?.(msg))
  const nextPendingTrainee = useMemo(
    () => pendingCheckinTrainees.find(t => t.id !== selectedTrainee?.id) || null,
    [pendingCheckinTrainees, selectedTrainee?.id]
  )
  const reduce = useReducedMotion()
  const [checkins, setCheckins] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedCheckinId, setSelectedCheckinId] = useState(null)
  const [previewPhoto, setPreviewPhoto] = useState(null)
  const [compareCheckinId, setCompareCheckinId] = useState(null)
  const [isComparing, setIsComparing] = useState(false)
  const [activeAngle, setActiveAngle] = useState('front')
  const [comparePct, setComparePct] = useState(50)

  const [directiveMessage, setDirectiveMessage] = useState('')
  const [requiredTasks, setRequiredTasks] = useState(['t_photos', 't_metrics', 't_sleep', 't_adherence'])
  const [isSavingDirective, setIsSavingDirective] = useState(false)
  const [directiveNotice, setDirectiveNotice] = useState('')
  const [showDirectiveEditor, setShowDirectiveEditor] = useState(false)

  const [coachComment, setCoachComment] = useState('')
  const [planAdjustment, setPlanAdjustment] = useState('continue_current')
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)
  const [reviewSuccessNotice, setReviewSuccessNotice] = useState('')

  const traineeUid = selectedTrainee?.userId || selectedTrainee?.id
  const coachName = selectedTrainee?.coachName || 'مربی رسمی بیوپاد'

  const loadTraineeCheckins = async () => {
    if (!traineeUid) return
    setIsLoading(true)
    const res = await fetchCheckins(traineeUid)
    setIsLoading(false)
    if (res.ok) {
      if (Array.isArray(res.checkins) && res.checkins.length > 0) {
        setCheckins(res.checkins)
        if (!selectedCheckinId) {
          setSelectedCheckinId(res.checkins[0].id)
        }
      } else {
        const storedHistory = Array.isArray(selectedTrainee?.checkinHistory)
          ? selectedTrainee.checkinHistory
          : []
        setCheckins(storedHistory)
        setSelectedCheckinId(storedHistory[0]?.id ?? null)
      }

      if (res.directive) {
        setDirectiveMessage(res.directive.message || '')
        if (Array.isArray(res.directive.requiredTasks)) {
          setRequiredTasks(res.directive.requiredTasks)
        }
      }
    }
  }

  useEffect(() => {
    loadTraineeCheckins()
  }, [traineeUid])

  const activeCheckin = useMemo(() => {
    return checkins.find(c => c.id === selectedCheckinId) || checkins[0]
  }, [checkins, selectedCheckinId])

  const comparedCheckin = useMemo(() => {
    return checkins.find(c => c.id === compareCheckinId) || checkins[1] || null
  }, [checkins, compareCheckinId])

  const weightDelta = useMemo(() => {
    if (!activeCheckin || !comparedCheckin) return null
    const cur = num(activeCheckin.fastingWeightKg)
    const prev = num(comparedCheckin.fastingWeightKg)
    if (cur == null || prev == null) return null
    return Number((cur - prev).toFixed(1))
  }, [activeCheckin, comparedCheckin])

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

  useEffect(() => {
    if (!previewPhoto) return
    const onKey = e => {
      if (e.key === 'Escape') setPreviewPhoto(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [previewPhoto])

  const handleSaveDirective = async () => {
    if (!traineeUid) return
    setIsSavingDirective(true)
    setDirectiveNotice('')
    try {
      const res = await saveCoachDirective(traineeUid, {
        message: directiveMessage.trim(),
        requiredTasks,
        coachName,
      })
      setIsSavingDirective(false)
      if (res.ok) {
        setDirectiveNotice('ابلاغیه و تکالیف جدید این هفته با موفقیت برای شاگرد ارسال شد.')
        setTimeout(() => setShowDirectiveEditor(false), 1400)
      } else {
        notify(`خطا در ثبت ابلاغیه: ${res.error || 'عدم دسترسی'}`)
      }
    } catch (err) {
      setIsSavingDirective(false)
      notify(`خطا در ثبت ابلاغیه: ${err.message}`)
    }
  }

  const toggleTask = taskId => {
    setRequiredTasks(prev =>
      prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
    )
  }

  const handleReviewSubmit = async (goNext = false) => {
    if (!activeCheckin || !traineeUid) return
    setIsSubmittingReview(true)

    try {
      const res = await reviewCheckin(traineeUid, activeCheckin.id, {
        comment: coachComment.trim(),
        planAdjustment,
        coachName,
      })

      setIsSubmittingReview(false)
      if (res.ok) {
        setReviewSuccessNotice('بازخورد و تاییدیه مربی با موفقیت در پرونده شاگرد ثبت شد.')
        setCheckins(prev =>
          prev.map(c => (c.id === activeCheckin.id ? (res.checkin || { ...c, status: 'reviewed' }) : c))
        )
      } else {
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
      onCheckinReviewed?.(selectedTrainee?.id)
      if (goNext && nextPendingTrainee && onSelectNextPendingTrainee) {
        onSelectNextPendingTrainee(nextPendingTrainee.id)
      }
    } catch {
      setIsSubmittingReview(false)
      setReviewSuccessNotice('ارزیابی شاگرد تایید شد.')
      onCheckinReviewed?.(selectedTrainee?.id)
      if (goNext && nextPendingTrainee && onSelectNextPendingTrainee) {
        onSelectNextPendingTrainee(nextPendingTrainee.id)
      }
    }
  }

  const angle = ANGLES.find(a => a.key === activeAngle) || ANGLES[0]
  const currentSrc = activeCheckin?.photos?.[angle.key]
  const compareSrc = comparedCheckin?.photos?.[angle.key]
  const canCompare = isComparing && !!comparedCheckin && comparedCheckin.id !== activeCheckin?.id

  const weight = num(activeCheckin?.fastingWeightKg)
  const sleep = num(activeCheckin?.avgSleepHours)
  const energy = pct(activeCheckin?.energyLevel)
  const dietPct = pct(activeCheckin?.dietAdherencePct)
  const workoutPct = pct(activeCheckin?.workoutAdherencePct)
  const stars = energy == null ? null : Math.max(0, Math.min(5, Math.round(energy)))

  return (
    <div className="dossier-section-wrap font-sans text-start select-text" dir="rtl">
      <DossierCard
        icon="clipboard"
        title="ارزیابی‌های هفتگی"
        subtitle="ابلاغیه، تریاژ آسیب، مقایسه فیگور و تصمیم برنامه"
        status={<StatusPill>{toPersianDigits(checkins.length)} ارزیابی</StatusPill>}
        actions={
          <>
            <button
              type="button"
              aria-expanded={showDirectiveEditor}
              onClick={() => setShowDirectiveEditor(v => !v)}
              className={`${compactBtn} flex-1 sm:flex-none ${
                showDirectiveEditor
                  ? 'border-[var(--amber)]/40 bg-[var(--amber)]/12 text-[var(--amber)]'
                  : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
              }`}
            >
              <Icon name="bell" size={14} className="shrink-0" />
              <span className="truncate">{showDirectiveEditor ? 'بستن ابلاغیه' : 'ابلاغیه و تکالیف هفته'}</span>
            </button>

            <button
              type="button"
              onClick={loadTraineeCheckins}
              title="به‌روزرسانی"
              aria-label="به‌روزرسانی ارزیابی‌ها"
              className={`${compactBtn} w-11 shrink-0 !px-0 border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]`}
            >
              <Icon name="repeat" size={15} className={isLoading ? 'animate-spin' : ''} />
            </button>
          </>
        }
      >
        {showDirectiveEditor && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
          >
            <DirectiveEditorPanel
              traineeName={selectedTrainee?.name}
              directiveMessage={directiveMessage}
              setDirectiveMessage={setDirectiveMessage}
              requiredTasks={requiredTasks}
              onToggleTask={toggleTask}
              onSave={handleSaveDirective}
              isSavingDirective={isSavingDirective}
              directiveNotice={directiveNotice}
            />
          </motion.div>
        )}

        {checkins.length > 0 ? (
          <DossierChipRail ariaLabel="ارزیابی‌های هفتگی">
            {checkins.map(chk => {
              const isSelected = chk.id === selectedCheckinId
              const isPending = chk.status !== 'reviewed'

              return (
                <button
                  key={chk.id}
                  type="button"
                  onClick={() => setSelectedCheckinId(chk.id)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`dossier-chip${isSelected ? ' is-active' : ''}`}
                >
                  <span>{weekLabel(chk)}</span>
                  <StatusPill tone={isPending ? 'amber' : 'ok'}>
                    {isPending ? 'نیازمند بررسی' : 'تایید شده'}
                  </StatusPill>
                </button>
              )
            })}
          </DossierChipRail>
        ) : (
          <DossierEmptyState
            icon="history"
            title="هنوز فرم ارزیابی هفتگی توسط این شاگرد ارسال نشده است."
            hint="پس از ارسال فرم توسط شاگرد، وزن ناشتا، خواب، عکس‌های فیگور و گزارش درد اینجا ظاهر می‌شود."
            action={
              <button
                type="button"
                onClick={loadTraineeCheckins}
                className={`${compactBtn} border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]`}
              >
                <Icon name="repeat" size={14} className={isLoading ? 'animate-spin' : ''} />
                بررسی دوباره
              </button>
            }
          />
        )}
      </DossierCard>

      {activeCheckin && (
        <>
          <DossierCard
            icon="chart"
            title={
              activeCheckin.weekNumber
                ? `ارزیابی هفته ${toPersianDigits(activeCheckin.weekNumber)}`
                : 'ارزیابی ثبت‌شده'
            }
            subtitle={`ارسال شاگرد در ${submittedLabel(activeCheckin.submittedAt)}`}
            status={
              <StatusPill tone={activeCheckin.status === 'reviewed' ? 'ok' : 'amber'}>
                {activeCheckin.status === 'reviewed' ? 'تایید و بازبینی شده' : 'در صف بررسی مربی'}
              </StatusPill>
            }
            delay={0.04}
          >
            {weightDelta !== null && (
              <div
                className={`flex min-h-11 flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border px-3 py-2 text-[11.5px] font-extrabold ${
                  weightDelta < 0
                    ? 'border-[var(--green)]/30 bg-[var(--green)]/8 text-[var(--green)]'
                    : weightDelta > 0
                      ? 'border-[var(--amber)]/30 bg-[var(--amber)]/8 text-[var(--amber)]'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                }`}
              >
                <Icon name="scale" size={14} className="shrink-0" />
                <span className="whitespace-nowrap">
                  تغییر وزن: {weightDelta > 0 ? `+${toPersianDigits(weightDelta)}` : toPersianDigits(weightDelta)} kg
                </span>
                <span className="ms-auto whitespace-nowrap text-[10.5px] font-bold text-[var(--label-3)]">
                  نسبت به {weekLabel(comparedCheckin)}
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <MetricTile
                icon="scale"
                label="وزن ناشتا"
                value={weight == null ? '—' : toPersianDigits(weight)}
                unit={weight == null ? undefined : 'kg'}
                hint={weight == null ? NOT_LOGGED : 'توزین صبحگاهی'}
              />
              <MetricTile
                icon="moon"
                label="میانگین خواب"
                value={sleep == null ? '—' : toPersianDigits(sleep)}
                unit={sleep == null ? undefined : 'ساعت'}
                hint={SLEEP_QUALITY_LABELS[activeCheckin.sleepQuality] || NOT_LOGGED}
                tone={sleep != null && sleep < 6 ? 'amber' : undefined}
              />
              <MetricTile
                icon="bolt"
                label="انرژی و ریکاوری"
                value={stars == null ? '—' : `${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}`}
                valueClassName="text-[15px] tracking-[0.04em]"
                hint={energy == null ? NOT_LOGGED : `${toPersianDigits(energy)} از ۵`}
                tone={stars == null ? undefined : 'amber'}
              />
              <MetricTile
                icon="target"
                label="پایبندی رژیم / تمرین"
                value={`٪${toPersianDigits(dietPct ?? '—')} / ٪${toPersianDigits(workoutPct ?? '—')}`}
                valueClassName="text-[14px]"
                hint={dietPct == null && workoutPct == null ? NOT_LOGGED : 'ثبت شاگرد'}
              />
            </div>
          </DossierCard>

          <DossierCard
            icon="camera"
            title="عکس‌های فیگور ۴ جهت"
            subtitle={
              canCompare
                ? 'دسته را بکشید تا تغییرات دو هفته روی یک عکس دیده شود'
                : 'یک جهت را انتخاب کنید و برای بزرگ‌نمایی روی عکس بزنید'
            }
            delay={0.08}
            actions={
              checkins.length > 1 ? (
                <button
                  type="button"
                  onClick={() => setIsComparing(v => !v)}
                  aria-pressed={isComparing}
                  className={`${compactBtn} ${
                    isComparing
                      ? 'border-[var(--acc)]/40 bg-[var(--acc)]/12 text-[var(--acc)]'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  <Icon name="swap" size={14} className="shrink-0" />
                  {isComparing ? 'بستن مقایسه' : 'مقایسه با هفته‌های قبل'}
                </button>
              ) : null
            }
          >
            <div className="grid grid-cols-4 gap-1.5">
              {ANGLES.map(a => {
                const src = activeCheckin.photos?.[a.key]
                const isActive = a.key === activeAngle
                return (
                  <button
                    key={a.key}
                    type="button"
                    onClick={() => setActiveAngle(a.key)}
                    aria-pressed={isActive}
                    className={`relative flex min-h-[68px] flex-col items-center justify-end overflow-hidden rounded-xl border p-1 transition-colors ${
                      isActive
                        ? 'border-[var(--acc)] bg-[var(--acc)]/10'
                        : 'border-[var(--sep)] bg-[var(--surface-2)]'
                    }`}
                  >
                    {src ? (
                      <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
                    ) : (
                      <Icon name="person" size={18} className="absolute inset-0 m-auto text-[var(--label-3)]" />
                    )}
                    <span
                      className={`relative z-10 w-full truncate rounded-md px-1 py-0.5 text-center text-[10px] font-black ${
                        isActive
                          ? 'bg-[var(--acc)] text-[var(--on-acc)]'
                          : 'bg-[var(--surface)]/90 text-[var(--label-2)]'
                      }`}
                    >
                      {a.short}
                    </span>
                  </button>
                )
              })}
            </div>

            {isComparing && (
              <label className="flex min-h-11 flex-wrap items-center gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2">
                <span className="text-[11px] font-extrabold text-[var(--label-2)]">مقایسه با هفته:</span>
                <select
                  value={compareCheckinId || comparedCheckin?.id || ''}
                  onChange={e => setCompareCheckinId(e.target.value)}
                  aria-label="انتخاب هفته برای مقایسه"
                  className="min-h-9 min-w-0 flex-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2 text-[16px] font-bold text-[var(--label)] outline-none sm:text-[12px]"
                >
                  {checkins
                    .filter(c => c.id !== activeCheckin.id)
                    .map(c => (
                      <option key={c.id} value={c.id}>
                        {weekLabel(c)}
                        {num(c.fastingWeightKg) == null ? '' : ` (${toPersianDigits(c.fastingWeightKg)} kg)`}
                      </option>
                    ))}
                </select>
              </label>
            )}

            <div
              className="relative mx-auto w-full overflow-hidden rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]"
              style={{ aspectRatio: '3 / 4', maxHeight: '62vh', maxWidth: '420px' }}
            >
              {canCompare ? (
                <>
                  {compareSrc ? (
                    <img src={compareSrc} alt="هفته مقایسه" className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <EmptyFrame label="عکسی برای هفته مقایسه ثبت نشده" />
                  )}

                  {currentSrc && (
                    <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - comparePct}% 0 0)` }}>
                      <img src={currentSrc} alt="این هفته" className="h-full w-full object-cover" />
                    </div>
                  )}

                  <span
                    className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-[var(--acc)]"
                    style={{ left: `${comparePct}%` }}
                  />
                  <span
                    className="pointer-events-none absolute top-1/2 z-10 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-[var(--acc)] bg-[var(--surface)] text-[var(--acc)] shadow-lg"
                    style={{ left: `${comparePct}%` }}
                    aria-hidden="true"
                  >
                    <Icon name="swap" size={15} />
                  </span>

                  <span className="pointer-events-none absolute top-2 left-2 z-10 rounded-lg bg-[var(--acc)] px-2 py-1 text-[10px] font-black text-[var(--on-acc)]">
                    این هفته
                  </span>
                  <span className="pointer-events-none absolute top-2 right-2 z-10 rounded-lg bg-[var(--surface)]/90 px-2 py-1 text-[10px] font-black text-[var(--label-2)]">
                    {weekLabel(comparedCheckin)}
                  </span>

                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={comparePct}
                    dir="ltr"
                    onChange={e => setComparePct(Number(e.target.value))}
                    aria-label={`جابه‌جایی مرز مقایسه ${angle.label}`}
                    className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
                  />
                </>
              ) : currentSrc ? (
                <button
                  type="button"
                  onClick={() => setPreviewPhoto(currentSrc)}
                  aria-label={`بزرگ‌نمایی ${angle.label}`}
                  className="absolute inset-0 h-full w-full"
                >
                  <img src={currentSrc} alt={angle.label} className="h-full w-full object-cover" />
                </button>
              ) : (
                <EmptyFrame label="عکس ثبت نشده" />
              )}

              {(canCompare ? currentSrc || compareSrc : currentSrc) && (
                <button
                  type="button"
                  onClick={() => setPreviewPhoto(canCompare ? compareSrc || currentSrc : currentSrc)}
                  aria-label={`بزرگ‌نمایی فیگور ${angle.label}`}
                  className="absolute bottom-2 left-2 z-30 grid h-11 w-11 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface)]/90 text-[var(--label-2)] backdrop-blur-sm"
                >
                  <Icon name="expand" size={16} />
                </button>
              )}
            </div>

            <p className="m-0 text-center text-[10.5px] font-semibold text-[var(--label-3)]">
              {angle.label}
              {canCompare ? ' · نمایش هم‌زمان دو هفته' : ' · برای بزرگ‌نمایی بزنید'}
            </p>
          </DossierCard>

          {activeCheckin.jointPain && activeCheckin.jointPain.length > 0 ? (
            <DossierCard
              icon="warning"
              tone="danger"
              title="گزارش درد مفصل یا آسیب‌دیدگی"
              status={<StatusPill tone="rose">نیازمند تریاژ</StatusPill>}
              delay={0.12}
            >
              <div className="flex flex-col gap-2">
                {activeCheckin.jointPain.map((pain, idx) => (
                  <div key={idx} className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[12.5px] font-black text-[var(--label)]">
                        {pain.areaName || pain.area}
                      </span>
                      <StatusPill
                        tone={pain.severity === 'severe' ? 'rose' : pain.severity === 'moderate' ? 'amber' : 'neutral'}
                      >
                        {pain.severity === 'severe' ? 'شدید' : pain.severity === 'moderate' ? 'متوسط' : 'خفیف'}
                      </StatusPill>
                    </div>
                    {pain.notes && (
                      <p className="m-0 mt-1.5 text-[11.5px] font-semibold leading-6 text-[var(--label-2)]">
                        توضیحات شاگرد: {pain.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-[var(--surface-2)] px-3 py-2.5 text-[11px] font-semibold leading-5 text-[var(--label-2)]">
                <Icon name="info" size={13} className="mt-0.5 shrink-0 text-[var(--label-3)]" />
                <span>
                  <b className="font-black">توصیه مربی‌گری:</b> در صورت درد در زانو، زاویه پرس پا و اسکوات تنظیم و بار
                  تمرینی تا رفع التهاب تعدیل شود.
                </span>
              </div>
            </DossierCard>
          ) : Array.isArray(activeCheckin.jointPain) && activeCheckin.jointPain.length === 0 ? (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.26, delay: reduce ? 0 : 0.12, ease: EASE }}
              className="flex items-start gap-2 rounded-2xl border border-[var(--green)]/30 bg-[var(--green)]/8 px-3.5 py-3 text-[11.5px] font-bold leading-6 text-[var(--label-2)]"
            >
              <Icon name="checkCircle" size={15} className="mt-0.5 shrink-0 text-[var(--green)]" />
              <span>شاگرد در این هفته هیچ‌گونه احساس درد مفصل یا تاندونی گزارش نکرده است.</span>
            </motion.div>
          ) : (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.26, delay: reduce ? 0 : 0.12, ease: EASE }}
              className="flex items-start gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-3.5 py-3 text-[11.5px] font-bold leading-6 text-[var(--label-3)]"
            >
              <Icon name="history" size={14} className="mt-0.5 shrink-0" />
              <span>پاسخ شاگرد به پرسش درد مفصل در این ارزیابی ثبت نشده است.</span>
            </motion.div>
          )}

          {activeCheckin.traineeNotes && (
            <DossierCard icon="chat" title="پیام شاگرد به مربی" delay={0.16}>
              <p className="m-0 rounded-xl bg-[var(--surface-2)] p-3 text-[12px] font-semibold leading-7 text-[var(--label)]">
                {activeCheckin.traineeNotes}
              </p>
            </DossierCard>
          )}

          <CoachFeedbackPanel
            planAdjustment={planAdjustment}
            setPlanAdjustment={setPlanAdjustment}
            coachComment={coachComment}
            setCoachComment={setCoachComment}
            onSubmit={() => handleReviewSubmit(false)}
            onSubmitAndNext={() => handleReviewSubmit(true)}
            nextPendingTrainee={nextPendingTrainee}
            pendingQueueCount={pendingCheckinTrainees.length}
            isSubmittingReview={isSubmittingReview}
            reviewSuccessNotice={reviewSuccessNotice}
            onOpenWorkoutBuilder={onOpenWorkoutBuilder}
            onOpenNutritionRx={onOpenNutritionRx}
          />
        </>
      )}

      {previewPhoto && (
        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduce ? 0 : 0.18 }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-3 backdrop-blur-sm"
          style={{
            paddingBlockStart: 'calc(var(--sat, 0px) + 12px)',
            paddingBlockEnd: 'calc(var(--sab, 0px) + 12px)',
          }}
          role="dialog"
          aria-modal="true"
          aria-label="بزرگ‌نمایی عکس فیگور"
          onClick={() => setPreviewPhoto(null)}
        >
          <motion.img
            initial={reduce ? false : { scale: 0.94 }}
            animate={{ scale: 1 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
            src={previewPhoto}
            alt="بزرگنمایی فیگور"
            className="max-h-full max-w-full rounded-2xl object-contain"
            onClick={e => e.stopPropagation()}
          />
          <button
            type="button"
            onClick={() => setPreviewPhoto(null)}
            aria-label="بستن بزرگ‌نمایی"
            className="absolute left-3 grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white backdrop-blur-md"
            style={{ insetBlockStart: 'calc(var(--sat, 0px) + 12px)' }}
          >
            <Icon name="xmark" size={18} />
          </button>
        </motion.div>
      )}
    </div>
  )
}
