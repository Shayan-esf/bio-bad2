import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { TextArea } from '@shared/ui/controls.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import DossierChipRail from '@domains/coaching/components/ui/DossierChipRail.jsx'
import { COACH_COMMENT_PRESETS, PLAN_ADJUSTMENT_OPTIONS } from '../constants/checkin-presets.js'

const EASE = [0.22, 1, 0.36, 1]

const BRIDGES = [
  {
    ids: ['adjust_workout', 'adjust_both'],
    icon: 'dumbbell',
    title: 'طراح تمرین شاگرد',
    sub: 'اصلاح وزنه، تکرار یا جایگزینی حرکات فشاری به دلیل آسیب',
    cta: 'باز کردن تمرین',
    key: 'workout',
  },
  {
    ids: ['adjust_diet', 'adjust_both'],
    icon: 'apple',
    title: 'تجویز رژیم غذایی شاگرد',
    sub: 'تنظیم کالری، پروتئین و مکمل‌ها بر اساس نوسان وزن',
    cta: 'باز کردن رژیم',
    key: 'diet',
  },
]

export default function CoachFeedbackPanel({
  planAdjustment,
  setPlanAdjustment,
  coachComment,
  setCoachComment,
  onSubmit,
  onSubmitAndNext,
  nextPendingTrainee,
  pendingQueueCount = 0,
  isSubmittingReview,
  reviewSuccessNotice,
  onOpenWorkoutBuilder,
  onOpenNutritionRx,
}) {
  const reduce = useReducedMotion()
  const openBridge = { workout: onOpenWorkoutBuilder, diet: onOpenNutritionRx }

  return (
    <DossierCard
      icon="chat"
      title="بازخورد مربی و تصمیم برنامه"
      subtitle="تصمیم هفته آینده را ثبت کنید و مستقیم به طراح تمرین یا رژیم بروید"
      delay={0.2}
      status={
        reviewSuccessNotice ? (
          <StatusPill tone="ok" icon="check">{reviewSuccessNotice}</StatusPill>
        ) : (
          <StatusPill tone={planAdjustment === 'continue_current' ? 'neutral' : 'amber'}>
            پیش‌نویس بازبینی
          </StatusPill>
        )
      }
    >
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-extrabold text-[var(--label-2)]">
          تصمیم درباره برنامه هفته آینده
        </span>
        <div className="grid grid-cols-1 gap-2 min-[520px]:grid-cols-2" role="group" aria-label="تصمیم درباره برنامه هفته آینده">
          {PLAN_ADJUSTMENT_OPTIONS.map(opt => {
            const isOn = planAdjustment === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPlanAdjustment(opt.id)}
                aria-pressed={isOn}
                className={`relative flex min-h-[56px] items-center gap-2.5 overflow-hidden rounded-xl border p-3 text-start transition-colors ${
                  isOn
                    ? 'border-[var(--acc)] bg-[var(--acc)]/10'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] active:bg-[var(--surface-3)]'
                }`}
              >
                {isOn && (
                  <motion.span
                    layoutId="checkin-decision-fill"
                    className="absolute inset-0 bg-[var(--acc)]/8"
                    transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                    aria-hidden="true"
                  />
                )}
                <span className="relative grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--surface)] text-[15px]" aria-hidden="true">
                  {opt.icon}
                </span>
                <span className={`relative min-w-0 flex-1 text-[11.5px] font-extrabold leading-5 ${isOn ? 'text-[var(--label)]' : 'text-[var(--label-2)]'}`}>
                  {opt.label}
                </span>
                {isOn && <Icon name="check" size={15} className="relative shrink-0 text-[var(--acc)]" />}
              </button>
            )
          })}
        </div>
      </div>

      {BRIDGES.filter(b => b.ids.includes(planAdjustment)).map(bridge => (
        <motion.div
          key={bridge.key}
          initial={reduce ? false : { opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
          className="flex flex-col gap-2.5 rounded-xl border border-[var(--amber)]/30 bg-[var(--amber)]/8 p-3 min-[520px]:flex-row min-[520px]:items-center"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--amber)]/15 text-[var(--amber)]" aria-hidden="true">
            <Icon name={bridge.icon} size={16} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] font-black text-[var(--label)]">{bridge.title}</span>
            <span className="mt-0.5 block text-[10.5px] font-semibold leading-4 text-[var(--label-3)]">{bridge.sub}</span>
          </span>
          <button
            type="button"
            onClick={openBridge[bridge.key]}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--amber)]/40 bg-[var(--surface)] px-3.5 text-[12px] font-extrabold text-[var(--label)] transition-colors active:scale-[0.98]"
          >
            {bridge.cta}
            <Icon name="chevronLeft" size={14} />
          </button>
        </motion.div>
      ))}

      <div className="flex flex-col gap-2">
        <label className="text-[11px] font-extrabold text-[var(--label-2)]" htmlFor="coach-review-comment">
          پیام تفصیلی مربی به شاگرد:
        </label>

        <DossierChipRail ariaLabel="پیام‌های آماده">
          {COACH_COMMENT_PRESETS.map((preset, idx) => {
            const label = typeof preset === 'string' ? `پیام آماده ${toPersianDigits(idx + 1)}` : preset.label
            const txt = typeof preset === 'string' ? preset : preset.text
            return (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  setCoachComment(prev => {
                    const current = (prev || '').trim()
                    if (!current) return txt
                    if (current.includes(txt)) return prev
                    return `${current}\n${txt}`
                  })
                }
                title={txt}
                className="dossier-chip"
              >
                <Icon name="plus" size={12} className="dossier-chip__icon" />
                {label}
              </button>
            )
          })}
        </DossierChipRail>

        <TextArea
          id="coach-review-comment"
          value={coachComment}
          onChange={e => setCoachComment(e.target.value)}
          placeholder="تحلیل تغییرات عضلانی، نکات خواب، رژیم و تصمیم هفته آینده..."
          rows={4}
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmittingReview}
          className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--acc)] px-4 text-[13px] font-black text-[var(--on-acc)] shadow-[0_12px_26px_-18px_var(--acc)] transition-transform active:scale-[0.98] disabled:opacity-60"
        >
          <Icon name={isSubmittingReview ? 'repeat' : 'checkCircle'} size={17} className={isSubmittingReview ? 'animate-spin' : ''} />
          {isSubmittingReview ? 'در حال ثبت تاییدیه و ارسال به شاگرد...' : 'تایید ارزیابی و ارسال بازخورد'}
        </button>

        {nextPendingTrainee && onSubmitAndNext && (
          <button
            type="button"
            onClick={onSubmitAndNext}
            disabled={isSubmittingReview}
            className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[var(--acc)]/40 bg-[var(--acc)]/12 px-4 text-[12.5px] font-black text-[var(--label)] transition-transform active:scale-[0.98] disabled:opacity-60"
            title={`تایید و رفتن به چک‌این ${nextPendingTrainee.name}`}
          >
            <span>تایید و شاگرد بعدی ({nextPendingTrainee.name})</span>
            {pendingQueueCount > 1 && (
              <span className="rounded-full bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-extrabold text-[var(--label-2)]">
                {toPersianDigits(pendingQueueCount)}
              </span>
            )}
            <Icon name="chevronLeft" size={15} />
          </button>
        )}
      </div>
    </DossierCard>
  )
}
