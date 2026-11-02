import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { QUICK_STEP_INDICES, STEP_HEADERS } from './step-presets.js'
import { vibrate } from '@app/lib/sound.js'

// The strip above the questions: step navigation, quick/full mode switch, the step counter,
// the current-step banner and the segmented track used to jump between steps.
export function AnalysisHeader({
  isFirstStep,
  isLastStep,
  isQuickMode,
  step,
  setStep,
  setProfilingMode,
  activeStepsList,
  currentStepPos,
  currentStepNum,
  TOTAL_STEPS,
  progressPercent,
  currentMeta,
  handleNext,
  handlePrev,
  handleClose,
  handleResetToStart,
  syncCurrentDataToStore,
}) {
  return (
    <header className="shrink-0 pb-2.5 border-b border-black/5 dark:border-white/10 mb-2 space-y-2">
      {/* Top Control Bar */}
      <div className="flex items-center justify-between gap-1.5 sm:gap-2">
        {/* Chevron Nav on Right (Start in RTL) - Explicit LTR with clean directional arrows */}
        <div className="flex items-center gap-1" dir="ltr">
             {/* Right Button (>): always NEXT / مرحله بعد */}
          <button
            type="button"
            disabled={isLastStep}
            onClick={handleNext}
            aria-label="مرحله بعد"
            title="مرحله بعد"
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)] active:scale-90 disabled:opacity-25 disabled:pointer-events-none cursor-pointer transition-all shadow-2xs"
          >
            <Icon name="chevronRight" className="w-3.5 h-3.5" />
          </button>
          {/* Left Button (<): always PREVIOUS / مرحله قبل */}
          <button
            type="button"
            disabled={isFirstStep}
            onClick={handlePrev}
            aria-label="مرحله قبل"
            title="مرحله قبل"
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)] active:scale-90 disabled:opacity-25 disabled:pointer-events-none cursor-pointer transition-all shadow-2xs"
          >
            <Icon name="chevronLeft" className="w-3.5 h-3.5" />
          </button>

        </div>

        {/* Mode Switcher Pill: سریع (۷ مرحله) vs جامع (۱۷ مرحله) */}
        <div className="flex bg-[var(--surface-2)] p-0.5 sm:p-1 rounded-2xl border border-black/5 dark:border-white/10 text-[10.5px] sm:text-[11px] font-bold shadow-inner">
          <button
            type="button"
            onClick={() => {
              vibrate(10)
              setProfilingMode('quick')
              if (!QUICK_STEP_INDICES.includes(step)) {
                const closest = [...QUICK_STEP_INDICES].reverse().find(i => i <= step) ?? QUICK_STEP_INDICES[0]
                setStep(closest)
              }
            }}
            className={`px-2 sm:px-2.5 py-1 rounded-xl cursor-pointer transition-all duration-200 flex items-center gap-1 sm:gap-1.5 ${
              isQuickMode
                ? 'bg-[#0284C7] text-white shadow-xs font-black'
                : 'text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            <span className="text-amber-300">⚡</span>
            <span>سریع</span>
            <span className={`text-[9px] font-mono px-1 rounded-full ${isQuickMode ? 'bg-white/20 text-white' : 'bg-black/5 dark:bg-white/10 text-[var(--label-3)]'}`}>
              {toPersianDigits(QUICK_STEP_INDICES.length)}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              vibrate(10)
              setProfilingMode('full')
            }}
            className={`px-2 sm:px-2.5 py-1 rounded-xl cursor-pointer transition-all duration-200 flex items-center gap-1 sm:gap-1.5 ${
              !isQuickMode
                ? 'bg-[var(--surface-card)] text-[#0284C7] dark:text-sky-400 shadow-xs font-black border border-black/5 dark:border-white/10'
                : 'text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            <span>📋</span>
            <span>جامع</span>
            <span className={`text-[9px] font-mono px-1 rounded-full ${!isQuickMode ? 'bg-sky-500/15 text-[#0284C7] dark:text-sky-300' : 'bg-black/5 dark:bg-white/10 text-[var(--label-3)]'}`}>
              {toPersianDigits(17)}
            </span>
          </button>
        </div>

        {/* Right Section in RTL: Step Badge & Close */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          {/* Step Counter Badge with restart button */}
          <button
            type="button"
            onClick={handleResetToStart}
            title={currentStepNum > 1 ? 'ویرایش از ابتدا (شروع از مرحله ۱)' : 'مرحله فعلی'}
            className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-sky-600 to-[#0284C7] hover:from-sky-700 hover:to-blue-600 active:scale-95 text-white font-black text-[12px] shadow-xs tabular-nums tracking-wide flex items-center justify-center gap-1 cursor-pointer transition-all"
          >
            <span dir="ltr">
              {currentStepNum} / {TOTAL_STEPS}
            </span>
            {currentStepNum > 1 && (
              <Icon name="refresh" className="w-2.5 h-2.5 opacity-80" />
            )}
          </button>

          {/* Close Button on Left (End in RTL) */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="بستن"
            title="بستن"
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)] active:scale-90 flex items-center justify-center cursor-pointer transition-all shadow-2xs"
          >
            <Icon name="xmark" className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Step Context Banner: Current Step Title, Category & Progress % */}
      <div className="flex items-center justify-between gap-2 px-1 py-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-xl bg-[#0284C7]/10 dark:bg-sky-500/15 text-[#0284C7] dark:text-sky-400 flex items-center justify-center shrink-0 border border-[#0284C7]/20">
            <Icon name={currentMeta.icon} className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[12.5px] font-black text-[var(--label)] truncate">
                {currentMeta.titleFa}
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--label-3)] text-[9.5px] font-bold shrink-0">
                {currentMeta.category}
              </span>
            </div>
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-500/10 text-[#0284C7] dark:text-sky-400 text-[11px] font-black tabular-nums">
          <span>{toPersianDigits(progressPercent)}٪</span>
          <span className="text-[9.5px] font-normal text-[var(--label-3)]">پیشرفت</span>
        </div>
      </div>

      {/* Interactive Segmented Step Track for Quick Jumping */}
      <div className="w-full pt-0.5">
        <div className="flex items-center gap-1 w-full" dir="rtl">
          {activeStepsList.map((stepIdx, pos) => {
            const isCompleted = pos < currentStepPos
            const isCurrent = pos === currentStepPos
            const meta = STEP_HEADERS[stepIdx] || { titleFa: `مرحله ${pos + 1}` }
            return (
              <button
                key={stepIdx}
                type="button"
                onClick={() => {
                  vibrate(8)
                  syncCurrentDataToStore()
                  setStep(stepIdx)
                }}
                title={`${toPersianDigits(pos + 1)}. ${meta.titleFa}`}
                className={`h-1.5 flex-1 rounded-full transition-all duration-200 cursor-pointer ${
                  isCurrent
                    ? 'bg-[#0284C7] ring-2 ring-[#0284C7]/30 scale-y-125'
                    : isCompleted
                    ? 'bg-[#0284C7]/60 hover:bg-[#0284C7]/80'
                    : 'bg-black/10 dark:bg-white/10 hover:bg-black/20 dark:hover:bg-white/20'
                }`}
              />
            )
          })}
        </div>
      </div>
    </header>
  )
}
