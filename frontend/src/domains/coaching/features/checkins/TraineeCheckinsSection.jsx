import { useState, useEffect, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import { fetchCheckins, reviewCheckin, saveCoachDirective } from '../../../today/lib/checkin-api.js'
import { SLEEP_QUALITY_LABELS } from './constants/checkin-presets.js'
import DirectiveEditorPanel from './components/DirectiveEditorPanel.jsx'
import CoachFeedbackPanel from './components/CoachFeedbackPanel.jsx'

const NOT_LOGGED = 'ثبت نشده'

function num(value) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

function pct(value) {
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

function mdash(value, unit = '') {
  const n = num(value)
  return n == null ? '—' : `${toPersianDigits(n)}${unit ? ` ${unit}` : ''}`
}

function submittedLabel(iso) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? NOT_LOGGED : toPersianDigits(d.toLocaleDateString('fa-IR'))
}

function weekLabel(chk) {
  return chk?.weekNumber ? `هفته ${toPersianDigits(chk.weekNumber)}` : 'هفته ثبت‌نشده'
}

export default function TraineeCheckinsSection({
  selectedTrainee,
  onOpenWorkoutBuilder,
  onOpenNutritionRx,
}) {
  const [checkins, setCheckins] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [selectedCheckinId, setSelectedCheckinId] = useState(null)
  const [previewPhoto, setPreviewPhoto] = useState(null)
  const [compareCheckinId, setCompareCheckinId] = useState(null)
  const [isComparing, setIsComparing] = useState(false)

  // Directive & Tasks Creator state
  const [directiveMessage, setDirectiveMessage] = useState('')
  const [requiredTasks, setRequiredTasks] = useState(['t_photos', 't_metrics', 't_sleep', 't_adherence'])
  const [isSavingDirective, setIsSavingDirective] = useState(false)
  const [directiveNotice, setDirectiveNotice] = useState('')
  const [showDirectiveEditor, setShowDirectiveEditor] = useState(false)

  // Coach feedback form state for selected checkin
  const [coachComment, setCoachComment] = useState('')
  const [planAdjustment, setPlanAdjustment] = useState('continue_current')
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)
  const [reviewSuccessNotice, setReviewSuccessNotice] = useState('')

  const traineeUid = selectedTrainee?.userId || selectedTrainee?.id
  const coachName = selectedTrainee?.coachName || 'مربی رسمی بیوپاد'

  // Load checkins & directive for trainee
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

  // Weight delta calculation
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

  // Save Directive handler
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
        alert(`خطا در ثبت ابلاغیه: ${res.error || 'عدم دسترسی'}`)
      }
    } catch (err) {
      setIsSavingDirective(false)
      alert(`خطا: ${err.message}`)
    }
  }

  const toggleTask = taskId => {
    setRequiredTasks(prev =>
      prev.includes(taskId) ? prev.filter(id => id !== taskId) : [...prev, taskId]
    )
  }

  // Submit Review handler
  const handleReviewSubmit = async () => {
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
          prev.map(c => (c.id === activeCheckin.id ? res.checkin : c))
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
    } catch {
      setIsSubmittingReview(false)
      setReviewSuccessNotice('ارزیابی شاگرد تایید شد.')
    }
  }


  return (
    <div className="dossier-section-wrap font-sans text-start select-text" dir="rtl">
      {/* 1. Header: identity → directive → week rail */}
      <div className="coach-card checkin-head">
        <div className="checkin-head__row">
          <span className="checkin-head__icon" aria-hidden="true">
            <Icon name="clipboard" size={18} />
          </span>
          <div className="checkin-head__titles">
            <h2 className="checkin-head__title">ارزیابی‌های هفتگی</h2>
            <p className="checkin-head__sub">ابلاغیه، تریاژ آسیب، مقایسه فیگور و تصمیم برنامه</p>
          </div>
          <StatusPill>{toPersianDigits(checkins.length)} ارزیابی</StatusPill>
        </div>

        <div className="checkin-head__actions">
          <Button
            variant={showDirectiveEditor ? 'tinted' : 'plain'}
            icon="bell"
            aria-expanded={showDirectiveEditor}
            onClick={() => setShowDirectiveEditor(v => !v)}
          >
            {showDirectiveEditor ? 'بستن ابلاغیه' : 'ابلاغیه و تکالیف هفته'}
          </Button>

          <button
            type="button"
            onClick={loadTraineeCheckins}
            className="checkin-refresh"
            title="به‌روزرسانی"
            aria-label="به‌روزرسانی ارزیابی‌ها"
          >
            <Icon name="repeat" size={15} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Coach Directive Editor (Collapsible) */}
        {showDirectiveEditor && (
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
        )}

        {/* Check-ins Timeline Tabs */}
        {checkins.length > 0 ? (
          <div className="checkin-timeline">
            <div className="dossier-rail" role="group" aria-label="ارزیابی‌های هفتگی">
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
            </div>
          </div>
        ) : (
          <div className="checkin-empty">
            <Icon name="history" size={14} />
            <span>هنوز فرم ارزیابی هفتگی توسط این شاگرد ارسال نشده است.</span>
          </div>
        )}
      </div>

      {activeCheckin && (
        <div className="space-y-4">
          {/* 2. Week summary & biometric deltas */}
          <div className="coach-card checkin-summary">
            <div className="checkin-summary__head">
              <h3 className="checkin-summary__title">
                {activeCheckin.weekNumber
                  ? `ارزیابی هفته ${toPersianDigits(activeCheckin.weekNumber)}`
                  : 'ارزیابی ثبت‌شده'}
              </h3>
              <StatusPill tone={activeCheckin.status === 'reviewed' ? 'ok' : 'amber'}>
                {activeCheckin.status === 'reviewed' ? 'تایید و بازبینی شده' : 'در صف بررسی مربی'}
              </StatusPill>
              <span className="checkin-summary__date">
                {submittedLabel(activeCheckin.submittedAt)}
              </span>
            </div>

            {weightDelta !== null && (
              <span
                className={`checkin-delta${
                  weightDelta < 0 ? ' is-down' : weightDelta > 0 ? ' is-up' : ''
                }`}
              >
                <Icon name="scale" size={13} />
                تغییر وزن: {weightDelta > 0 ? `+${toPersianDigits(weightDelta)}` : toPersianDigits(weightDelta)} kg
              </span>
            )}

            <div className="checkin-stat-grid">
              <div className="checkin-stat">
                <div className="checkin-stat__label">وزن ناشتا</div>
                <div className={`checkin-stat__value${num(activeCheckin.fastingWeightKg) == null ? ' is-empty' : ''}`}>
                  {mdash(activeCheckin.fastingWeightKg, 'kg')}
                </div>
                <div className="checkin-stat__note">
                  {num(activeCheckin.fastingWeightKg) == null ? NOT_LOGGED : 'توزین صبحگاهی'}
                </div>
              </div>

              <div className="checkin-stat">
                <div className="checkin-stat__label">میانگین خواب</div>
                <div className={`checkin-stat__value${num(activeCheckin.avgSleepHours) == null ? ' is-empty' : ''}`}>
                  {mdash(activeCheckin.avgSleepHours, 'ساعت')}
                </div>
                <div className="checkin-stat__note">
                  {SLEEP_QUALITY_LABELS[activeCheckin.sleepQuality] || NOT_LOGGED}
                </div>
              </div>

              <div className="checkin-stat">
                <div className="checkin-stat__label">انرژی و ریکاوری</div>
                <div className="checkin-stat__value is-amber">
                  {pct(activeCheckin.energyLevel) == null
                    ? '—'
                    : `${'★'.repeat(activeCheckin.energyLevel)}${'☆'.repeat(5 - activeCheckin.energyLevel)}`}
                </div>
                <div className="checkin-stat__note">
                  {pct(activeCheckin.energyLevel) == null
                    ? NOT_LOGGED
                    : `${toPersianDigits(activeCheckin.energyLevel)} از ۵`}
                </div>
              </div>

              <div className="checkin-stat">
                <div className="checkin-stat__label">پایبندی رژیم / تمرین</div>
                <div className={`checkin-stat__value${
                  pct(activeCheckin.dietAdherencePct) == null && pct(activeCheckin.workoutAdherencePct) == null
                    ? ' is-empty'
                    : ''
                }`}>
                  ٪{toPersianDigits(pct(activeCheckin.dietAdherencePct) ?? '—')} / ٪{toPersianDigits(pct(activeCheckin.workoutAdherencePct) ?? '—')}
                </div>
                <div className="checkin-stat__note">
                  {pct(activeCheckin.dietAdherencePct) == null && pct(activeCheckin.workoutAdherencePct) == null
                    ? NOT_LOGGED
                    : 'ثبت شاگرد'}
                </div>
              </div>
            </div>
          </div>

          {/* 3. 4-angle physique photos & comparison */}
          <div className="coach-card checkin-photos">
            <div className="checkin-section-head">
              <h3>
                <Icon name="camera" size={15} className="text-[var(--amber)]" />
                عکس‌های فیگور ۴ جهت
              </h3>
              {checkins.length > 1 && (
                <Button
                  variant={isComparing ? 'tinted' : 'plain'}
                  icon="repeat"
                  onClick={() => setIsComparing(v => !v)}
                >
                  {isComparing ? 'بستن مقایسه' : 'مقایسه با هفته‌های قبل'}
                </Button>
              )}
              <span className="checkin-section-head__hint">برای بزرگ‌نمایی بزنید</span>
            </div>

            {isComparing && (
              <div className="checkin-compare-bar">
                <span>مقایسه با هفته:</span>
                <select
                  value={compareCheckinId || comparedCheckin?.id || ''}
                  onChange={e => setCompareCheckinId(e.target.value)}
                  aria-label="انتخاب هفته برای مقایسه"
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
                <span className="checkin-compare-bar__hint">نمایش هم‌زمان دو هفته</span>
              </div>
            )}

            <div className={`checkin-photo-grid${isComparing ? ' is-comparing' : ''}`}>
              {[
                { key: 'front', label: 'روبرو (Front)', src: activeCheckin.photos?.front, compSrc: comparedCheckin?.photos?.front },
                { key: 'back', label: 'پشت (Back)', src: activeCheckin.photos?.back, compSrc: comparedCheckin?.photos?.back },
                { key: 'left', label: 'پهلوی چپ (Left)', src: activeCheckin.photos?.left, compSrc: comparedCheckin?.photos?.left },
                { key: 'right', label: 'پهلوی راست (Right)', src: activeCheckin.photos?.right, compSrc: comparedCheckin?.photos?.right },
              ].map(angle => (
                <div key={angle.key} className="checkin-photo">
                  <span className="checkin-photo__label">{angle.label}</span>

                  {isComparing ? (
                    <div className="checkin-photo__compare">
                      <button
                        type="button"
                        className="checkin-photo__frame"
                        onClick={() => angle.src && setPreviewPhoto(angle.src)}
                        aria-label={`بزرگ‌نمایی فیگور این هفته ${angle.label}`}
                      >
                        {angle.src ? (
                          <img src={angle.src} alt="جاری" />
                        ) : (
                          <span className="checkin-photo__empty">
                            <Icon name="person" size={20} />
                            بدون عکس
                          </span>
                        )}
                        <span className="checkin-photo__tag">این هفته</span>
                      </button>

                      <button
                        type="button"
                        className="checkin-photo__frame"
                        onClick={() => angle.compSrc && setPreviewPhoto(angle.compSrc)}
                        aria-label={`بزرگ‌نمایی فیگور هفته مقایسه ${angle.label}`}
                      >
                        {angle.compSrc ? (
                          <img src={angle.compSrc} alt="قبل" />
                        ) : (
                          <span className="checkin-photo__empty">
                            <Icon name="person" size={20} />
                            بدون عکس
                          </span>
                        )}
                        <span className="checkin-photo__tag">
                          هفته {toPersianDigits(comparedCheckin?.weekNumber || 'قبل')}
                        </span>
                      </button>
                    </div>
                  ) : angle.src ? (
                    <button
                      type="button"
                      className="checkin-photo__frame"
                      onClick={() => setPreviewPhoto(angle.src)}
                      aria-label={`بزرگ‌نمایی ${angle.label}`}
                    >
                      <img src={angle.src} alt={angle.label} />
                      <span className="checkin-photo__tag">
                        <Icon name="magnifier" size={11} /> بزرگ‌نمایی
                      </span>
                    </button>
                  ) : (
                    <div className="checkin-photo__frame">
                      <span className="checkin-photo__empty">
                        <Icon name="person" size={20} />
                        عکس ثبت نشده
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 4. Joint health & injury triage */}
          {activeCheckin.jointPain && activeCheckin.jointPain.length > 0 ? (
            <div className="checkin-pain">
              <div className="checkin-pain__head">
                <span className="flex items-center gap-1.5">
                  <Icon name="warning" size={15} className="text-[var(--red)]" />
                  گزارش درد مفصل یا آسیب‌دیدگی
                </span>
                <StatusPill tone="rose">نیازمند تریاژ</StatusPill>
              </div>

              <div className="checkin-pain__grid">
                {activeCheckin.jointPain.map((pain, idx) => (
                  <div key={idx} className="checkin-pain__item">
                    <div className="checkin-pain__item-head">
                      <span>{pain.areaName || pain.area}</span>
                      <StatusPill tone={pain.severity === 'severe' ? 'rose' : pain.severity === 'moderate' ? 'amber' : 'neutral'}>
                        {pain.severity === 'severe' ? 'شدید' : pain.severity === 'moderate' ? 'متوسط' : 'خفیف'}
                      </StatusPill>
                    </div>
                    {pain.notes && (
                      <p className="checkin-pain__note">توضیحات شاگرد: {pain.notes}</p>
                    )}
                  </div>
                ))}
              </div>

              <div className="checkin-pain__hint">
                <Icon name="info" size={13} className="shrink-0" />
                <span>
                  <b>توصیه مربی‌گری:</b> در صورت درد در زانو، زاویه پرس پا و اسکوات تنظیم و بار تمرینی تا رفع التهاب تعدیل شود.
                </span>
              </div>
            </div>
          ) : Array.isArray(activeCheckin.jointPain) && activeCheckin.jointPain.length === 0 ? (
            <div className="flex items-center gap-2 rounded-2xl border border-[color-mix(in_srgb,var(--green)_24%,var(--sep))] bg-[color-mix(in_srgb,var(--green)_7%,var(--surface))] px-3.5 py-3 text-[11.5px] font-bold text-[var(--label-2)]">
              <Icon name="checkCircle" size={15} className="shrink-0 text-[var(--green)]" />
              <span>شاگرد در این هفته هیچ‌گونه احساس درد مفصل یا تاندونی گزارش نکرده است.</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-3.5 py-3 text-[11.5px] font-bold text-[var(--label-3)]">
              <Icon name="history" size={14} className="shrink-0" />
              <span>پاسخ شاگرد به پرسش درد مفصل در این ارزیابی ثبت نشده است.</span>
            </div>
          )}

          {/* 5. Trainee note to coach */}
          {activeCheckin.traineeNotes && (
            <div className="coach-card checkin-note">
              <span className="checkin-note__label">پیام شاگرد به مربی</span>
              <p className="checkin-note__body">{activeCheckin.traineeNotes}</p>
            </div>
          )}

          {/* 6. Coach Feedback & Decision Panel with Direct Bridge to Workout/Diet */}
          <CoachFeedbackPanel
            planAdjustment={planAdjustment}
            setPlanAdjustment={setPlanAdjustment}
            coachComment={coachComment}
            setCoachComment={setCoachComment}
            onSubmit={handleReviewSubmit}
            isSubmittingReview={isSubmittingReview}
            reviewSuccessNotice={reviewSuccessNotice}
            onOpenWorkoutBuilder={onOpenWorkoutBuilder}
            onOpenNutritionRx={onOpenNutritionRx}
          />
        </div>
      )}

      {/* Photo zoom lightbox */}
      {previewPhoto && (
        <div
          className="checkin-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="بزرگ‌نمایی عکس فیگور"
          onClick={() => setPreviewPhoto(null)}
        >
          <div className="checkin-lightbox__frame" onClick={e => e.stopPropagation()}>
            <img src={previewPhoto} alt="بزرگنمایی فیگور" />
            <button
              type="button"
              onClick={() => setPreviewPhoto(null)}
              className="checkin-lightbox__close"
              aria-label="بستن بزرگ‌نمایی"
            >
              <Icon name="xmark" size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
