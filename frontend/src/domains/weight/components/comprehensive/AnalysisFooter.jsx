import Icon from '@shared/ui/Icon.jsx'
import { DEFERRED_STEPS } from './step-presets.js'

// The single action under the question: skip the reaction, continue (or defer), or finish.
export function AnalysisFooter({ step, isLastStep, activeReaction, handleNext, handleComplete, dismissReactionNow }) {
  return (
    <footer className="shrink-0 pt-2 border-t border-black/5 dark:border-white/10 mt-auto">
      {activeReaction ? (
        <button
          type="button"
          onClick={dismissReactionNow}
          className="w-full h-12 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-[14px] font-black flex items-center justify-center gap-2 shadow-sm hover:brightness-105 active:scale-[0.99] cursor-pointer transition-all"
        >
          <span>عبور سریع به مرحله بعد</span>
          <Icon name="chevronRight" style={{ fontSize: 13 }} />
        </button>
      ) : !isLastStep ? (
        <div className="flex items-center gap-2">
          {DEFERRED_STEPS[step] && (
            <button
              type="button"
              onClick={handleNext}
              className="flex-1 h-12 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] text-[11.5px] font-black flex items-center justify-center gap-1 transition-all cursor-pointer border border-black/5 dark:border-white/5 truncate px-2"
            >
              <span>تکمیل بعداً در {DEFERRED_STEPS[step].name}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            className={`${DEFERRED_STEPS[step] ? 'flex-1' : 'w-full'} h-12 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-[14px] font-black flex items-center justify-center gap-2 shadow-sm hover:brightness-105 active:scale-[0.99] cursor-pointer transition-all`}
          >
            <span>ادامه</span>
            <Icon name="chevronRight" style={{ fontSize: 13 }} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleComplete}
          className="w-full h-12 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-[14px] font-black flex items-center justify-center gap-2 shadow-md hover:brightness-105 active:scale-[0.99] cursor-pointer"
        >
          <Icon name="check" style={{ fontSize: 15 }} />
          <span>تکمیل و ثبت پرونده بیومتریک جامع</span>
        </button>
      )}
    </footer>
  )
}
