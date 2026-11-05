import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { PERIODIZATION_PHASES } from '../constants/periodization.js'

const SPLIT_OPTIONS = [
  'Push / Pull / Legs (PPL)',
  'بالاتنه / پایین‌تنه (Upper / Lower)',
  'اسپلیت ۴ روزه کلاسیک',
  'فول بادی ۳ روزه اختصاصی',
]

const phaseBadge =
  'rounded-full border border-[color-mix(in_oklab,var(--amber)_28%,transparent)] bg-[color-mix(in_oklab,var(--amber)_10%,transparent)] px-2 py-0.5 text-[10px] font-black text-[var(--amber)]'

function Stepper({ label, value, onDec, onInc, hint }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-1.5">
      <span className="text-[11px] font-bold text-[var(--label-3)]">{label}</span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onDec}
          aria-label={`${label}: کمتر`}
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]"
        >
          <Icon name="minus" size={12} />
        </button>
        <span className="min-w-10 text-center font-mono text-xs font-black text-[var(--label)]" title={hint}>
          {toPersianDigits(value)}
        </span>
        <button
          type="button"
          onClick={onInc}
          aria-label={`${label}: بیشتر`}
          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]"
        >
          <Icon name="plus" size={12} />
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
    <div className="space-y-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-xs sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_oklab,var(--amber)_14%,transparent)] text-[var(--amber)]">
            <Icon name="dumbbell" size={17} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="m-0 text-sm font-extrabold text-[var(--label)] sm:text-base">
                تدوین برنامه تمرینی اختصاصی
              </h2>
              <span className={phaseBadge}>فاز: {activePhase.shortName}</span>
            </div>
            <p className="m-0 mt-0.5 text-xs text-[var(--label-3)]">
              جلسات، فاز پریودایزیشن، سوپرست، بار ۱RM و ملاحظات بیومکانیک
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenTemplateModal}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)]"
          >
            <Icon name="sparkles" size={13} className="text-[var(--amber)]" />
            <span>الگوهای آماده</span>
          </button>

          <button
            type="button"
            onClick={onSaveTemplate}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-bold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)]"
          >
            <Icon name="bookmark" size={13} />
            <span>ذخیره الگو</span>
          </button>

          <button
            type="button"
            onClick={onSendPlan}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-black text-white shadow-xs transition-colors hover:bg-amber-500"
          >
            <Icon name="arrowUpRight" size={13} />
            <span>ارسال به شاگرد</span>
          </button>
        </div>
      </div>

      {/* Phase selector */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-[var(--label-3)]">فاز پریودایزیشن دوره</span>
          <div className="flex flex-wrap items-center gap-2">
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

        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {Object.keys(PERIODIZATION_PHASES).map(key => {
            const phase = PERIODIZATION_PHASES[key]
            const isSelected = selectedPhaseKey === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectPhase(key)}
                aria-pressed={isSelected ? 'true' : 'false'}
                className={`flex cursor-pointer flex-col justify-between gap-1 rounded-xl border p-2.5 text-start transition-colors ${
                  isSelected
                    ? 'border-[color-mix(in_oklab,var(--amber)_55%,transparent)] bg-[var(--surface-2)]'
                    : 'border-[var(--sep)] bg-[var(--surface-2)]/50 hover:border-[var(--label-3)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold text-[var(--label)]">{phase.shortName}</span>
                  <Icon name={phase.icon} size={14} style={{ color: phase.accent }} />
                </div>
                <div className="line-clamp-1 text-[10px] text-[var(--label-3)]">{phase.desc}</div>
                <div className="flex items-center justify-between border-t border-[var(--sep)] pt-1 text-[10px] font-mono text-[var(--label-2)]">
                  <span>RPE {phase.rpeRange}</span>
                  <span>{phase.repRange}</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {isDeloadRecommended && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[color-mix(in_oklab,var(--amber)_28%,transparent)] bg-[color-mix(in_oklab,var(--amber)_10%,transparent)] p-3 text-xs">
          <div className="flex min-w-0 items-start gap-2">
            <Icon name="alertTriangle" size={16} className="mt-0.5 shrink-0 text-[var(--amber)]" />
            <span className="leading-relaxed text-[var(--label)]">
              <strong>هشدار ریکاوری:</strong> در هفته {toPersianDigits(currentWeek)} بارگیری سنگین است؛ برای
              هفته بعد دیلود پیشنهاد می‌شود تا خستگی سیستم عصبی و فشار تاندون جمع نشود.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelectPhase('deload')}
            className="shrink-0 cursor-pointer rounded-lg border border-[color-mix(in_oklab,var(--amber)_45%,transparent)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-black text-[var(--amber)]"
          >
            اعمال فاز دیلود
          </button>
        </div>
      )}

      {/* Plan configuration */}
      <div className="grid grid-cols-1 gap-3 border-t border-[var(--sep)] pt-3 text-xs sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-[11px] font-bold text-[var(--label-3)]">عنوان دوره:</span>
          <input
            type="text"
            value={selectedTrainee?.currentPlanName || ''}
            onChange={e => onPlanFieldChange('currentPlanName', e.target.value)}
            className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-1.5 font-bold text-[var(--label)] focus:outline-none focus:border-[color-mix(in_oklab,var(--amber)_55%,transparent)]"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-[11px] font-bold text-[var(--label-3)]">سیستم اسپلیت:</span>
          <select
            value={currentSplit}
            onChange={e => onPlanFieldChange('split', e.target.value)}
            className="w-full cursor-pointer rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-1.5 font-bold text-[var(--label)] focus:outline-none focus:border-[color-mix(in_oklab,var(--amber)_55%,transparent)]"
          >
            {splitOptions.map(option => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-[11px] font-bold text-[var(--label-3)]">جلسات در هفته:</span>
          <input
            type="number"
            min="1"
            max="7"
            value={selectedTrainee?.daysPerWeek ?? ''}
            onChange={e => onPlanFieldChange('daysPerWeek', e.target.value)}
            className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-1.5 font-bold text-[var(--label)] focus:outline-none focus:border-[color-mix(in_oklab,var(--amber)_55%,transparent)]"
          />
        </label>
      </div>

      {/* Autoregulation directives */}
      <div className="space-y-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-black text-[var(--label)]">
            <Icon name="sliders" size={14} className="text-[var(--amber)]" />
            <span>دستورالعمل خودتنظیمی برای شاگرد</span>
          </span>
          <span className="text-[10px] font-bold text-[var(--label-3)]">
            سقف RIR: ۱ الی ۲ تکرار
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 text-[11px] sm:grid-cols-2">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] p-2">
            <input
              type="checkbox"
              checked={selectedTrainee?.allowAutoSwap !== false}
              onChange={e => onPlanFieldChange('allowAutoSwap', e.target.checked)}
              className="rounded accent-amber-600"
            />
            <span className="font-bold text-[var(--label-2)]">مجوز جایگزینی حرکات مشابه</span>
          </label>

          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--sep)] bg-[var(--surface)] p-2">
            <input
              type="checkbox"
              checked={selectedTrainee?.autoDeload !== false}
              onChange={e => onPlanFieldChange('autoDeload', e.target.checked)}
              className="rounded accent-amber-600"
            />
            <span className="font-bold text-[var(--label-2)]">دی‌لود خودکار در افت ریکاوری (زیر ۵۰٪)</span>
          </label>
        </div>
      </div>
    </div>
  )
}
