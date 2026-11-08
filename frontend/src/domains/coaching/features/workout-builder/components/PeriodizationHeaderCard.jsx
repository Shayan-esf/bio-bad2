import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { PERIODIZATION_PHASES } from '../constants/periodization.js'

const SPLIT_OPTIONS = [
  'Push / Pull / Legs (PPL)',
  'بالاتنه / پایین‌تنه (Upper / Lower)',
  'اسپلیت ۴ روزه کلاسیک',
  'فول بادی ۳ روزه اختصاصی',
]

function Stepper({ label, value, onDec, onInc, hint }) {
  return (
    <div className="pz-step">
      <span className="pz-step__label">
        {label}
        {hint && <span className="pz-step__hint">{hint}</span>}
      </span>
      <div className="pz-step__controls">
        <button
          type="button"
          onClick={onDec}
          aria-label={`${label}: کمتر`}
          className="pz-step__btn"
        >
          <Icon name="minus" size={14} />
        </button>
        <span className="pz-step__value">{toPersianDigits(value)}</span>
        <button
          type="button"
          onClick={onInc}
          aria-label={`${label}: بیشتر`}
          className="pz-step__btn"
        >
          <Icon name="plus" size={14} />
        </button>
      </div>
    </div>
  )
}

export default function PeriodizationHeaderCard({
  selectedTrainee,
  selectedPhaseKey,
  onSelectPhase,
  currentWeek,
  totalWeeks,
  onChangeWeek,
  onChangeTotalWeeks,
  onPlanFieldChange,
  isDeloadRecommended,
  onOpenTemplateModal,
  onSaveTemplate,
  onSendPlan,
}) {
  const activePhase = PERIODIZATION_PHASES[selectedPhaseKey] || PERIODIZATION_PHASES.hypertrophy
  const currentSplit = selectedTrainee?.split || SPLIT_OPTIONS[0]
  const splitOptions = SPLIT_OPTIONS.includes(currentSplit)
    ? SPLIT_OPTIONS
    : [currentSplit, ...SPLIT_OPTIONS]

  return (
    <div className="pz">
      <div className="pz__head">
        <div className="pz__id">
          <span className="pz__icon">
            <Icon name="dumbbell" size={18} />
          </span>
          <div className="pz__titles">
            <h2 className="pz__title">تدوین برنامه تمرینی اختصاصی</h2>
            <p className="pz__sub">جلسات، فاز پریودایزیشن، سوپرست، بار ۱RM و ملاحظات بیومکانیک</p>
          </div>
          <span className="pz__badge">فاز: {activePhase.shortName}</span>
        </div>

        <div className="pz__actions">
          <button type="button" onClick={onOpenTemplateModal} className="pz-btn">
            <Icon name="sparkles" size={14} className="pz-btn__icon" />
            <span>الگوهای آماده</span>
          </button>
          <button type="button" onClick={onSaveTemplate} className="pz-btn">
            <Icon name="bookmark" size={14} />
            <span>ذخیره در بانک تمرین</span>
          </button>
          <button type="button" onClick={onSendPlan} className="pz-btn is-primary">
            <Icon name="arrowUpRight" size={14} />
            <span>ارسال به شاگرد</span>
          </button>
        </div>
      </div>

      <section className="pz__block">
        <div className="pz__block-head">
          <h3 className="pz__block-title">فاز پریودایزیشن دوره</h3>
          <div className="pz__steppers">
            <Stepper
              label="هفته جاری"
              value={currentWeek}
              hint={`از ${toPersianDigits(totalWeeks)} هفته`}
              onDec={() => onChangeWeek(currentWeek - 1)}
              onInc={() => onChangeWeek(currentWeek + 1)}
            />
            <Stepper
              label="طول دوره"
              value={totalWeeks}
              hint="هفته"
              onDec={() => onChangeTotalWeeks(totalWeeks - 1)}
              onInc={() => onChangeTotalWeeks(totalWeeks + 1)}
            />
          </div>
        </div>

        <div className="pz-phases">
          {Object.keys(PERIODIZATION_PHASES).map(key => {
            const phase = PERIODIZATION_PHASES[key]
            const isSelected = selectedPhaseKey === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectPhase(key)}
                aria-pressed={isSelected ? 'true' : 'false'}
                className={`pz-phase${isSelected ? ' is-on' : ''}`}
              >
                <span className="pz-phase__top">
                  <span className="pz-phase__name">{phase.shortName}</span>
                  <Icon name={phase.icon} size={15} style={{ color: phase.accent }} />
                </span>
                <span className="pz-phase__desc">{phase.desc}</span>
                <span className="pz-phase__meta">
                  <span>RPE {phase.rpeRange}</span>
                  <span>{phase.repRange}</span>
                  <span className="pz-phase__rest">{phase.restSec}</span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {isDeloadRecommended && (
        <div className="pz-warn">
          <div className="pz-warn__copy">
            <Icon name="alertTriangle" size={16} className="pz-warn__icon" />
            <p>
              <strong>هشدار ریکاوری:</strong> در هفته {toPersianDigits(currentWeek)} بارگیری سنگین است؛
              برای هفته بعد دیلود پیشنهاد می‌شود تا خستگی سیستم عصبی و فشار تاندون جمع نشود.
            </p>
          </div>
          <button type="button" onClick={() => onSelectPhase('deload')} className="pz-warn__btn">
            اعمال فاز دیلود
          </button>
        </div>
      )}

      <section className="pz__block">
        <h3 className="pz__block-title">مشخصات دوره</h3>
        <div className="pz-form">
          <label className="pz-field">
            <span className="pz-field__label">عنوان دوره</span>
            <input
              type="text"
              value={selectedTrainee?.currentPlanName || ''}
              onChange={e => onPlanFieldChange('currentPlanName', e.target.value)}
              className="pz-input"
            />
          </label>

          <label className="pz-field">
            <span className="pz-field__label">سیستم اسپلیت</span>
            <select
              value={currentSplit}
              onChange={e => onPlanFieldChange('split', e.target.value)}
              className="pz-input is-select"
            >
              {splitOptions.map(option => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="pz-field">
            <span className="pz-field__label">جلسات در هفته</span>
            <input
              type="number"
              min="1"
              max="7"
              value={selectedTrainee?.daysPerWeek ?? ''}
              onChange={e => onPlanFieldChange('daysPerWeek', e.target.value)}
              className="pz-input"
            />
          </label>
        </div>
      </section>

      <section className="pz__block">
        <div className="pz-auto__head">
          <span className="pz-auto__title">
            <Icon name="sliders" size={14} className="pz-auto__icon" />
            <span>دستورالعمل خودتنظیمی برای شاگرد</span>
          </span>
          <span className="pz-auto__note">سقف RIR: ۱ الی ۲ تکرار</span>
        </div>

        <div className="pz-auto__grid">
          <label className="pz-check">
            <input
              type="checkbox"
              checked={selectedTrainee?.allowAutoSwap !== false}
              onChange={e => onPlanFieldChange('allowAutoSwap', e.target.checked)}
            />
            <span>مجوز جایگزینی حرکات مشابه</span>
          </label>

          <label className="pz-check">
            <input
              type="checkbox"
              checked={selectedTrainee?.autoDeload !== false}
              onChange={e => onPlanFieldChange('autoDeload', e.target.checked)}
            />
            <span>دی‌لود خودکار در افت ریکاوری (زیر ۵۰٪)</span>
          </label>
        </div>
      </section>
    </div>
  )
}
