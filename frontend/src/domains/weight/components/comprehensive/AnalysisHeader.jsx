import { useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { QUICK_STEP_INDICES, FULL_STEP_INDICES, STEP_GROUPS, STEP_HEADERS } from './step-presets.js'
import { vibrate } from '@app/lib/sound.js'

// The strip above the questions: step navigation, quick/full mode switch, the step counter,
// the current-step banner and the grouped progress track used to jump between sections.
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
  currentMeta,
  handleNext,
  handlePrev,
  handleClose,
  handleResetToStart,
  syncCurrentDataToStore,
  mandatory = false,
}) {
  const activeSet = useMemo(() => new Set(activeStepsList), [activeStepsList])

  const groupedTracks = useMemo(() => {
    return STEP_GROUPS
      .map(group => {
        const steps = group.steps.filter(idx => activeSet.has(idx))
        if (steps.length === 0) return null
        const firstPos = activeStepsList.indexOf(steps[0])
        const lastPos = activeStepsList.indexOf(steps[steps.length - 1])
        const isCompleted = currentStepPos > lastPos
        const isCurrent = currentStepPos >= firstPos && currentStepPos <= lastPos
        const posInGroup = isCurrent ? steps.indexOf(step) : -1
        const fillPercent = isCompleted
          ? 100
          : isCurrent && posInGroup >= 0
          ? Math.round(((posInGroup + 1) / steps.length) * 100)
          : 0
        return {
          ...group,
          steps,
          isCompleted,
          isCurrent,
          fillPercent,
        }
      })
      .filter(Boolean)
  }, [activeSet, activeStepsList, currentStepPos, step])

  return (
    <header className="analysis-header mb-2 shrink-0 space-y-2.5 border-b border-[var(--border)] pb-3">
      {/* Top Control Bar: 3-column grid keeps mode switcher perfectly centered in all states (RTL, mobile, mandatory) */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        {/* Step Nav on Start (Right in RTL): Right arrow (>) = Previous, Left arrow (<) = Next */}
        <div className="flex items-center gap-1.5 justify-self-start">
          <button
            type="button"
            disabled={isFirstStep}
            onClick={handlePrev}
            aria-label="مرحله قبل"
            title="مرحله قبل"
            className="analysis-nav-button flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:border-[var(--border-strong,var(--border))] hover:text-[var(--label)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155dfc]/50 active:scale-95 disabled:pointer-events-none disabled:opacity-30"
          >
            <Icon name="chevronRight" size={16} />
          </button>
          <button
            type="button"
            disabled={isLastStep}
            onClick={handleNext}
            aria-label="مرحله بعد"
            title="مرحله بعد"
            className="analysis-next-shortcut flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:border-[var(--border-strong,var(--border))] hover:text-[var(--label)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155dfc]/50 active:scale-95 disabled:pointer-events-none disabled:opacity-30"
          >
            <Icon name="chevronLeft" size={16} />
          </button>
        </div>

        {/* Mode Switcher Segmented Control: سریع (۷) vs جامع (۱۶) */}
        <div
          role="tablist"
          aria-label="حالت تکمیل پروفایل"
          className="inline-flex shrink-0 items-center justify-self-center rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isQuickMode}
            aria-label={`حالت سریع، ${toPersianDigits(QUICK_STEP_INDICES.length)} مرحله`}
            onClick={() => {
              vibrate(10)
              setProfilingMode('quick')
              if (!QUICK_STEP_INDICES.includes(step)) {
                const closest = [...QUICK_STEP_INDICES].reverse().find(i => i <= step) ?? QUICK_STEP_INDICES[0]
                setStep(closest)
              }
            }}
            className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs tabular-nums transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155dfc]/50 ${
              isQuickMode
                ? 'bg-[var(--surface)] font-bold text-[var(--label)] shadow-sm ring-1 ring-black/5 dark:ring-white/10'
                : 'font-medium text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="bolt" size={14} className={isQuickMode ? 'text-[#155dfc]' : 'text-[var(--label-3)]'} />
            <span>سریع</span>
            <span
              className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10.5px] font-bold leading-none transition-colors ${
                isQuickMode
                  ? 'bg-[#155dfc]/12 text-[#155dfc]'
                  : 'bg-black/[0.06] text-[var(--label-3)] dark:bg-white/10'
              }`}
            >
              {toPersianDigits(QUICK_STEP_INDICES.length)}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isQuickMode}
            aria-label={`حالت جامع، ${toPersianDigits(FULL_STEP_INDICES.length)} مرحله`}
            onClick={() => {
              vibrate(10)
              setProfilingMode('full')
            }}
            className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs tabular-nums transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155dfc]/50 ${
              !isQuickMode
                ? 'bg-[var(--surface)] font-bold text-[var(--label)] shadow-sm ring-1 ring-black/5 dark:ring-white/10'
                : 'font-medium text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="clipboard" size={14} className={!isQuickMode ? 'text-[#155dfc]' : 'text-[var(--label-3)]'} />
            <span>جامع</span>
            <span
              className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10.5px] font-bold leading-none transition-colors ${
                !isQuickMode
                  ? 'bg-[#155dfc]/12 text-[#155dfc]'
                  : 'bg-black/[0.06] text-[var(--label-3)] dark:bg-white/10'
              }`}
            >
              {toPersianDigits(FULL_STEP_INDICES.length)}
            </span>
          </button>
        </div>

        {/* Close Button on End (Left in RTL); empty spacer when mandatory keeps switcher centered */}
        <div className="flex items-center justify-self-end">
          {!mandatory && (
            <button
              type="button"
              onClick={handleClose}
              aria-label="بستن"
              title="بستن"
              className="analysis-nav-button flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:border-[var(--border-strong,var(--border))] hover:text-[var(--label)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155dfc]/50 active:scale-95"
            >
              <Icon name="xmark" size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Step Context Banner: Current Step Title, Category & Combined Step/Progress */}
      <div className="flex flex-nowrap items-center justify-between gap-1.5 px-0.5 sm:gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[#155dfc] sm:h-8 sm:w-8">
            <Icon name={currentMeta.icon} size={15} />
          </div>
          <span className="min-w-0 truncate whitespace-nowrap text-[13px] font-bold leading-tight text-[var(--label)] sm:text-sm sm:leading-relaxed">
            {currentMeta.titleFa}
          </span>
        </div>

        <button
          type="button"
          onClick={handleResetToStart}
          disabled={currentStepNum <= 1}
          title={currentStepNum > 1 ? 'بازگشت به مرحله ۱' : 'مرحله فعلی'}
          className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-[var(--surface-2)] px-2 py-1 text-[11px] font-medium tabular-nums text-[var(--label-2)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155dfc]/50 sm:gap-1.5 sm:px-2.5 sm:py-1.5 sm:text-xs ${
            currentStepNum > 1 ? 'cursor-pointer hover:text-[var(--label)]' : 'cursor-default'
          }`}
        >
          {currentStepNum > 1 && <Icon name="rotateCcw" size={12} className="text-[var(--label-3)]" />}
          <span>{toPersianDigits(currentStepNum)} از {toPersianDigits(TOTAL_STEPS)}</span>
        </button>
      </div>

      {/* Grouped Progress Track (5 sections in full mode, 3 in quick mode) */}
      <div className="w-full pt-0.5">
        <div className="flex w-full items-center gap-1.5" dir="rtl">
          {groupedTracks.map(group => {
            const firstStepMeta = STEP_HEADERS[group.steps[0]]
            const groupLabel = `${group.label} (${toPersianDigits(group.steps.length)} سوال)`
            return (
              <button
                key={group.id}
                type="button"
                aria-current={group.isCurrent ? 'step' : undefined}
                onClick={() => {
                  vibrate(8)
                  syncCurrentDataToStore()
                  setStep(group.steps[0])
                }}
                title={firstStepMeta ? `${groupLabel} — ${firstStepMeta.titleFa}` : groupLabel}
                aria-label={groupLabel}
                className="relative h-2 flex-1 cursor-pointer overflow-hidden rounded-full bg-black/10 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155dfc]/50 dark:bg-white/10"
              >
                <span
                  className={`block h-full rounded-full transition-[width] duration-300 ${
                    group.isCompleted
                      ? 'bg-[#155dfc]/65'
                      : 'bg-[#155dfc]'
                  }`}
                  style={{ width: `${group.fillPercent}%` }}
                />
              </button>
            )
          })}
        </div>
      </div>
    </header>
  )
}
