import { useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { QUICK_STEP_INDICES, STEP_GROUPS, STEP_HEADERS } from './step-presets.js'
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
  progressPercent,
  currentMeta,
  handleNext,
  handlePrev,
  handleClose,
  handleResetToStart,
  syncCurrentDataToStore,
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

  const activeGroup = groupedTracks.find(g => g.isCurrent)

  return (
    <header className="mb-2 shrink-0 space-y-2.5 border-b border-[var(--border)] pb-3">
      {/* Top Control Bar */}
      <div className="flex items-center justify-between gap-2">
        {/* Chevron Nav on Right (Start in RTL): Right arrow (>) = Previous, Left arrow (<) = Next */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isFirstStep}
            onClick={handlePrev}
            aria-label="مرحله قبل"
            title="مرحله قبل"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)] active:scale-95 disabled:pointer-events-none disabled:opacity-30"
          >
            <Icon name="chevronRight" size={16} />
          </button>
          <button
            type="button"
            disabled={isLastStep}
            onClick={handleNext}
            aria-label="مرحله بعد"
            title="مرحله بعد"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)] active:scale-95 disabled:pointer-events-none disabled:opacity-30"
          >
            <Icon name="chevronLeft" size={16} />
          </button>
        </div>

        {/* Mode Switcher Segmented Control: سریع (۷) vs جامع (۱۷) */}
        <div
          role="tablist"
          aria-label="حالت تکمیل پروفایل"
          className="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isQuickMode}
            onClick={() => {
              vibrate(10)
              setProfilingMode('quick')
              if (!QUICK_STEP_INDICES.includes(step)) {
                const closest = [...QUICK_STEP_INDICES].reverse().find(i => i <= step) ?? QUICK_STEP_INDICES[0]
                setStep(closest)
              }
            }}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs tabular-nums transition-colors ${
              isQuickMode
                ? 'bg-[var(--surface)] font-semibold text-[var(--label)] shadow-2xs'
                : 'font-medium text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="bolt" size={14} className={isQuickMode ? 'text-[#155dfc]' : 'text-[var(--label-3)]'} />
            <span>سریع</span>
            <span className={isQuickMode ? 'text-[#155dfc]' : 'text-[var(--label-3)]'}>
              {toPersianDigits(QUICK_STEP_INDICES.length)}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isQuickMode}
            onClick={() => {
              vibrate(10)
              setProfilingMode('full')
            }}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs tabular-nums transition-colors ${
              !isQuickMode
                ? 'bg-[var(--surface)] font-semibold text-[var(--label)] shadow-2xs'
                : 'font-medium text-[var(--label-3)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="clipboard" size={14} className={!isQuickMode ? 'text-[#155dfc]' : 'text-[var(--label-3)]'} />
            <span>جامع</span>
            <span className={!isQuickMode ? 'text-[#155dfc]' : 'text-[var(--label-3)]'}>
              {toPersianDigits(17)}
            </span>
          </button>
        </div>

        {/* Close Button on Left (End in RTL) */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="بستن"
          title="بستن"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)] active:scale-95"
        >
          <Icon name="xmark" size={16} />
        </button>
      </div>

      {/* Step Context Banner: Current Step Title, Category & Combined Step/Progress */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] text-[#155dfc]">
            <Icon name={currentMeta.icon} size={16} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold text-[var(--label)]">
                {currentMeta.titleFa}
              </span>
              <span className="shrink-0 text-xs font-normal text-[var(--label-3)]">
                {activeGroup ? activeGroup.label : currentMeta.category}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetToStart}
          title={currentStepNum > 1 ? 'بازگشت به مرحله ۱' : 'مرحله فعلی'}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--surface-2)] px-2.5 py-1.5 text-xs font-medium tabular-nums text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
        >
          <span>{toPersianDigits(currentStepNum)} از {toPersianDigits(TOTAL_STEPS)}</span>
          <span aria-hidden="true" className="text-[var(--label-3)]">·</span>
          <span className="text-[#155dfc]">{toPersianDigits(progressPercent)}٪</span>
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
                onClick={() => {
                  vibrate(8)
                  syncCurrentDataToStore()
                  setStep(group.steps[0])
                }}
                title={firstStepMeta ? `${groupLabel} — ${firstStepMeta.titleFa}` : groupLabel}
                aria-label={groupLabel}
                className="relative h-2 flex-1 cursor-pointer overflow-hidden rounded-full bg-black/10 transition-opacity hover:opacity-90 dark:bg-white/10"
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
