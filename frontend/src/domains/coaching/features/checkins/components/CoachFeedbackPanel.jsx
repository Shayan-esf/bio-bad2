import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import { COACH_COMMENT_PRESETS, PLAN_ADJUSTMENT_OPTIONS } from '../constants/checkin-presets.js'

export default function CoachFeedbackPanel({
  planAdjustment,
  setPlanAdjustment,
  coachComment,
  setCoachComment,
  onSubmit,
  isSubmittingReview,
  reviewSuccessNotice,
  onOpenWorkoutBuilder,
  onOpenNutritionRx,
}) {
  return (
    <div className="coach-card coach-review">
      <div className="coach-review__head">
        <h3 className="coach-review__title">
          <Icon name="chat" size={15} className="text-[var(--amber)]" />
          بازخورد مربی و تصمیم برنامه
        </h3>

        {reviewSuccessNotice ? (
          <StatusPill tone="ok" icon="check">{reviewSuccessNotice}</StatusPill>
        ) : (
          <StatusPill tone={planAdjustment === 'continue_current' ? 'neutral' : 'amber'}>
            پیش‌نویس بازبینی
          </StatusPill>
        )}
      </div>

      <div>
        <label className="coach-review__label">تصمیم درباره برنامه هفته آینده</label>
        <div className="coach-review__options" role="group" aria-label="تصمیم درباره برنامه هفته آینده">
          {PLAN_ADJUSTMENT_OPTIONS.map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPlanAdjustment(opt.id)}
              aria-pressed={planAdjustment === opt.id}
              className={`coach-review__option${planAdjustment === opt.id ? ' is-on' : ''}`}
            >
              <span aria-hidden="true">{opt.icon}</span>
              <span>{opt.label}</span>
              {planAdjustment === opt.id && <Icon name="check" size={13} className="ms-auto" />}
            </button>
          ))}
        </div>
      </div>

      {/* Direct Bridge Buttons to Workout & Diet Builders */}
      {(planAdjustment === 'adjust_workout' || planAdjustment === 'adjust_both') && (
        <div className="coach-review__bridge">
          <div className="coach-review__bridge-copy">
            <span className="coach-review__bridge-title">
              <Icon name="dumbbell" size={14} className="text-[var(--amber)]" />
              طراح تمرین شاگرد
            </span>
            <span className="coach-review__bridge-sub">
              اصلاح وزنه، تکرار یا جایگزینی حرکات فشاری به دلیل آسیب
            </span>
          </div>
          <Button variant="tinted" trailingIcon="chevronLeft" onClick={onOpenWorkoutBuilder}>
            باز کردن تمرین
          </Button>
        </div>
      )}

      {(planAdjustment === 'adjust_diet' || planAdjustment === 'adjust_both') && (
        <div className="coach-review__bridge">
          <div className="coach-review__bridge-copy">
            <span className="coach-review__bridge-title">
              <Icon name="apple" size={14} className="text-[var(--amber)]" />
              تجویز رژیم غذایی شاگرد
            </span>
            <span className="coach-review__bridge-sub">
              تنظیم کالری، پروتئین و مکمل‌ها بر اساس نوسان وزن
            </span>
          </div>
          <Button variant="tinted" trailingIcon="chevronLeft" onClick={onOpenNutritionRx}>
            باز کردن رژیم
          </Button>
        </div>
      )}

      <div>
        <label className="coach-review__label" htmlFor="coach-review-comment">
          پیام تفصیلی مربی به شاگرد:
        </label>

        <div className="coach-review__presets" role="group" aria-label="پیام‌های آماده">
          {COACH_COMMENT_PRESETS.map((txt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCoachComment(txt)}
              className="coach-review__preset"
            >
              پیام آماده {toPersianDigits(idx + 1)}
            </button>
          ))}
        </div>

        <textarea
          id="coach-review-comment"
          value={coachComment}
          onChange={e => setCoachComment(e.target.value)}
          placeholder="تحلیل تغییرات عضلانی، نکات خواب، رژیم و تصمیم هفته آینده..."
          rows={3}
          className="field area mt-1.5"
        />
      </div>

      <Button
        variant="primary"
        type="button"
        icon={isSubmittingReview ? 'repeat' : 'checkCircle'}
        onClick={onSubmit}
        disabled={isSubmittingReview}
        className={`coach-review__submit${isSubmittingReview ? ' is-busy' : ''}`}
      >
        {isSubmittingReview
          ? 'در حال ثبت تاییدیه و ارسال به شاگرد...'
          : 'تایید ارزیابی و ارسال بازخورد'}
      </Button>
    </div>
  )
}
