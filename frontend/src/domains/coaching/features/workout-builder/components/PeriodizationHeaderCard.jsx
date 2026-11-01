import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { PERIODIZATION_PHASES } from '../constants/periodization.js'

export default function PeriodizationHeaderCard({
  selectedTrainee,
  selectedPhaseKey,
  setSelectedPhaseKey,
  currentWeek,
  totalWeeks,
  isDeloadRecommended,
  showMuscleReport,
  setShowMuscleReport,
  onOpenTemplateModal,
  onSaveTemplate,
  onSendPlan,
}) {
  const activePhase = PERIODIZATION_PHASES[selectedPhaseKey] || PERIODIZATION_PHASES.hypertrophy

  return (
<div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-4">
  <div className="flex items-center justify-between flex-wrap gap-3">
    <div className="flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
        <Icon name="dumbbell" size={17} />
      </div>
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-sm sm:text-base font-extrabold text-[var(--label)] m-0">
            تدوین و طراحی برنامه تمرینی اختصاصی
          </h2>
          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${activePhase.badgeColor}`}>
            فاز فعلی: {activePhase.shortName}
          </span>
        </div>
        <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
          تنظیم جلسات، فازهای پریودایزیشن، باندلینگ سوپرست، بار 1RM و مانیتورینگ بیومکانیک آسیب
        </p>
      </div>
    </div>

    <div className="flex items-center gap-2 flex-wrap">
      <button
        type="button"
        onClick={() => setShowMuscleReport(v => !v)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
          showMuscleReport
            ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
            : 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25 hover:bg-purple-500/20'
        }`}
      >
        <Icon name="activity" size={13} className={showMuscleReport ? 'text-white' : 'text-purple-500'} />
        <span>{showMuscleReport ? 'بستن آنالیز و نقشه عضلانی' : 'مشاهده نقشه و بالانس عضلانی'}</span>
      </button>

      <button
        type="button"
        onClick={onOpenTemplateModal}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
      >
        <Icon name="sparkles" size={13} className="text-amber-500" />
        <span>الگوهای آماده</span>
      </button>

      <button
        type="button"
        onClick={onSaveTemplate}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
      >
        <Icon name="bookmark" size={13} />
        <span>ذخیره الگو</span>
      </button>

      <button
        type="button"
        onClick={onSendPlan}
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer transition-colors"
      >
        <Icon name="send" size={13} />
        <span>ارسال و همگام‌سازی با شاگرد</span>
      </button>
    </div>
  </div>

  {/* Periodization Phase Selector Tiles */}
  <div className="pt-2">
    <div className="text-[11px] font-bold text-[var(--label-3)] mb-2 flex items-center justify-between">
      <span>انتخاب فاز پریودایزیشن دوره (Block Periodization):</span>
      <div className="flex items-center gap-2">
        <span>گام دوره:</span>
        <span className="font-mono font-bold text-[var(--label)]">
          هفته {toPersianDigits(currentWeek)} از {toPersianDigits(totalWeeks)}
        </span>
      </div>
    </div>

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
      {Object.keys(PERIODIZATION_PHASES).map(key => {
        const phase = PERIODIZATION_PHASES[key]
        const isSelected = selectedPhaseKey === key
        return (
          <button
            key={key}
            type="button"
            onClick={() => setSelectedPhaseKey(key)}
            className={`p-2.5 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between ${
              isSelected
                ? 'bg-[var(--surface-2)] border-amber-500 shadow-xs ring-1 ring-amber-500/20'
                : 'bg-[var(--surface-2)]/50 border-[var(--sep)] hover:border-[var(--label-3)]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[var(--label)]">{phase.shortName}</span>
              <Icon name={phase.icon} size={14} style={{ color: phase.accent }} />
            </div>
            <div className="text-[10px] text-[var(--label-3)] mt-1 line-clamp-1">{phase.desc}</div>
            <div className="flex items-center justify-between mt-2 pt-1 border-t border-[var(--sep)] text-[10px] text-[var(--label-2)] font-mono">
              <span>RPE: {phase.rpeRange}</span>
              <span>{phase.repRange}</span>
            </div>
          </button>
        )
      })}
    </div>
  </div>

  {/* Deload Recommendation Alert Banner */}
  {isDeloadRecommended && (
    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between flex-wrap gap-2 text-xs">
      <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
        <Icon name="alertTriangle" size={16} className="shrink-0 text-amber-500" />
        <span>
          <strong>هشدار ریکاوری سیستم عصبی:</strong> شاگرد در هفته {toPersianDigits(currentWeek)} بارگیری سنگین است. توصیه می‌شود برای هفته آتی فاز دیلود را اعمال کنید تا از تجمع خستگی سیستم عصبی مرکزی (CNS) و آسیب تاندون‌ها جلوگیری شود.
        </span>
      </div>
      <button
        type="button"
        onClick={() => setSelectedPhaseKey('deload')}
        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] cursor-pointer shrink-0 transition-colors"
      >
        اعمال فاز ریکاوری (دیلود)
      </button>
    </div>
  )}

  {/* Plan Configuration Grid */}
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[var(--sep)] text-xs">
    <div>
      <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">
        عنوان دوره تمرینی:
      </label>
      <input
        type="text"
        defaultValue={selectedTrainee.currentPlanName}
        className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
      />
    </div>

    <div>
      <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">
        سیستم اسپلیت:
      </label>
      <select
        defaultValue={selectedTrainee.split}
        className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500 cursor-pointer"
      >
        <option value="Push / Pull / Legs (PPL)">Push / Pull / Legs (PPL)</option>
        <option value="بالاتنه / پایین‌تنه (Upper / Lower)">بالاتنه / پایین‌تنه (Upper / Lower)</option>
        <option value="اسپلیت ۴ روزه کلاسیک">اسپلیت ۴ روزه کلاسیک</option>
        <option value="فول بادی ۳ روزه اختصاصی">فول بادی ۳ روزه اختصاصی</option>
      </select>
    </div>

    <div>
      <label className="text-[11px] font-bold text-[var(--label-3)] block mb-1">
        جلسات در هفته:
      </label>
      <input
        type="number"
        defaultValue={selectedTrainee.daysPerWeek}
        className="w-full px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] font-bold text-[var(--label)] focus:outline-none focus:border-amber-500"
      />
    </div>
  </div>

  {/* Autoregulation Directives for Trainee */}
  <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs space-y-2">
    <div className="flex items-center justify-between">
      <span className="font-black text-[var(--label)] flex items-center gap-1.5">
        <Icon name="sliders" size={14} className="text-amber-500" />
        <span>دستورالعمل اتورگولاسیون مربی (Autoregulation & Swap Directives)</span>
      </span>
      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
        فعال روی اپلیکیشن شاگرد
      </span>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-[11px]">
      <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)]">
        <input
          type="checkbox"
          defaultChecked={selectedTrainee?.allowAutoSwap !== false}
          className="rounded accent-amber-600"
        />
        <span className="font-bold text-[var(--label-2)]">مجوز جایگزینی هوشمند حرکات مشابه</span>
      </label>

      <label className="flex items-center gap-2 cursor-pointer p-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)]">
        <input
          type="checkbox"
          defaultChecked={true}
          className="rounded accent-amber-600"
        />
        <span className="font-bold text-[var(--label-2)]">دی‌لود خودکار در افت ریکاوری (زیر ۵۰٪)</span>
      </label>

      <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)]">
        <span className="text-[var(--label-3)] font-bold">سقف RIR مجاز:</span>
        <span className="font-black text-amber-600 dark:text-amber-400">۱ الی ۲ تکرار مانده به ناتوانی</span>
      </div>
    </div>
  </div>
</div>
  )
}
