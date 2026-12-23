import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'

import { profileOf, getFirstIncompleteStep, getQuestionnaireStats } from '@shared/lib/profile/profile-model.js'

import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

import { QUICK_STEP_INDICES, FULL_STEP_INDICES, REMAINING_STEP_INDICES, STEP_HEADERS, LIST_SELECTION_REACTIONS } from './comprehensive/step-presets.js'

import { useHealthImport } from './comprehensive/health-import.js'

import { useAnalysisForm } from './comprehensive/use-analysis-form.js'

import { completeBodyAnalysis } from './comprehensive/complete-analysis.js'

import { AnalysisHeader } from './comprehensive/AnalysisHeader.jsx'

import { AnalysisBody } from './comprehensive/AnalysisBody.jsx'

import { AnalysisFooter } from './comprehensive/AnalysisFooter.jsx'

import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang, RTL_LANGS, t, useLang } from '@shared/lib/i18n/i18n.js'
import { fmtNum } from '@shared/lib/i18n/format.js'

import { vibrate } from '@app/lib/sound.js'

// Steps that can be deferred with just-in-time unlocking in their dedicated views
/**
 * Comprehensive 17-step Body & Fitness Analysis Flow (آنالیز جامع ۱۷ مرحله‌ای فیتنس و فیزیولوژی)
 * Accessible on-demand for deep physical modeling and AI routine prescription.
 * Supports progressive profiling ('quick' mode = 7 day-1 core steps, 'full' mode = 17 comprehensive steps).
 */
export default function ComprehensiveBodyAnalysisSheet({
  S,
  update,
  toast,
  close,
  isFa: isFaProp,
  startAtStep = null,
  mode,
  mandatory = false,
  onComplete,
}) {
  useLang()
  const isRtl = RTL_LANGS.has(getLang())
  const isFa = isFaProp ?? (baseLang(getLang()) === 'fa')
  const user = useStore(s => s.user)
  const reduceMotion = useReducedMotion()
  const currentProfile = useMemo(() => profileOf(S, user), [S, user])

  const hasCompletedAnalysis = useMemo(() => {
    return Boolean(
      currentProfile?.fullAnalysisDone ||
      currentProfile?.deepProfileDone ||
      getQuestionnaireStats(currentProfile)?.isComplete
    )
  }, [currentProfile])

  const [profilingMode, setProfilingModeState] = useState(() => mode || (typeof startAtStep === 'number' && startAtStep !== 7 && !QUICK_STEP_INDICES.includes(startAtStep) ? 'full' : 'quick'))
  const [continuingFull, setContinuingFull] = useState(false)
  const [showQuickComplete, setShowQuickComplete] = useState(false)
  const setProfilingMode = next => {
    setShowQuickComplete(false)
    setContinuingFull(false)
    setProfilingModeState(next)
  }
  const isQuickMode = profilingMode === 'quick'

  const activeStepsList = useMemo(() => {
    return isQuickMode ? QUICK_STEP_INDICES : continuingFull ? REMAINING_STEP_INDICES : FULL_STEP_INDICES
  }, [isQuickMode, continuingFull])

  // Current Step: 0 to 16 (display 1 to 17) - Auto resume to first unfilled step if startAtStep is null/undefined
  const initialStep = useMemo(() => {
    if (typeof startAtStep === 'number' && activeStepsList.includes(startAtStep)) {
      return startAtStep
    }
    const firstIncomplete = getFirstIncompleteStep(currentProfile)
    return activeStepsList.includes(firstIncomplete)
      ? firstIncomplete
      : activeStepsList.find(idx => idx >= firstIncomplete) ?? activeStepsList[0]
  }, [startAtStep, currentProfile, activeStepsList])

  const [step, setStep] = useState(initialStep)

  const { fields, draft, syncCurrentDataToStore } = useAnalysisForm({ S, currentProfile, update })
  const {
    setGender, setBirthDate, setHeightCm, setWeightKg, setTrainingExperience, setWorkoutDays,
  } = fields

  const TOTAL_STEPS = activeStepsList.length
  const currentStepPos = activeStepsList.includes(step) ? activeStepsList.indexOf(step) : 0
  const currentStepNum = currentStepPos + 1
  const progressPercent = Math.round((currentStepNum / TOTAL_STEPS) * 100)
  const isFirstStep = currentStepPos <= 0
  const isLastStep = currentStepPos >= activeStepsList.length - 1

  const currentMeta = STEP_HEADERS[step] || {
    titleFa: isFa ? `مرحله ${toPersianDigits(currentStepNum)}` : `Step ${currentStepNum}`,
    subtitleFa: '',
    category: t("Body Analysis"),
    icon: 'clipboard',
  }

  const { healthImporting, handleImportAppleHealth } = useHealthImport({
    isFa,
    toast,
    setGender,
    setBirthDate,
    setHeightCm,
    setWeightKg,
    setTrainingExperience,
    setWorkoutDays,
  })

  const handleClose = () => {
    if (mandatory) return
    vibrate(6)
    syncCurrentDataToStore()
    if (close) close()
  }

  const handleResetToStart = () => {
    vibrate(10)
    syncCurrentDataToStore()
    setStep(activeStepsList[0] || 0)
  }

  const handlePrev = () => {
    vibrate(8)
    syncCurrentDataToStore()
    if (showQuickComplete) return setShowQuickComplete(false)
    setStep(activeStepsList[Math.max(0, currentStepPos - 1)])
  }

  const handleNext = () => {
    vibrate(8)
    syncCurrentDataToStore()
    if (isLastStep) {
      if (isQuickMode) setShowQuickComplete(true)
      else handleComplete()
      return
    }
    setStep(activeStepsList[currentStepPos + 1])
  }

  // Handle Final Submit
  function handleComplete(quickOnly = false) {
    completeBodyAnalysis({ update, sync: syncCurrentDataToStore, draft, currentProfile, isFa, toast, close, onComplete, quickOnly })
  }

  const continueFull = () => {
    syncCurrentDataToStore({ quickAnalysisDone: true })
    setShowQuickComplete(false)
    setProfilingModeState('full')
    setContinuingFull(true)
    setStep(REMAINING_STEP_INDICES[0])
  }

  // Active automatic character reaction state for list questions
  const [activeReaction, setActiveReaction] = useState(null)
  const reactionTimerRef = useRef(null)
  const handleNextRef = useRef(handleNext)
  handleNextRef.current = handleNext

  const dismissReactionNow = useCallback(() => {
    if (reactionTimerRef.current) {
      clearTimeout(reactionTimerRef.current)
      reactionTimerRef.current = null
    }
    setActiveReaction(null)
    if (handleNextRef.current) {
      handleNextRef.current()
    }
  }, [])

  const handleListSelect = useCallback((field, key, updaterFn) => {
    updaterFn()
    const reactionData = LIST_SELECTION_REACTIONS[field]?.[key]
    if (reactionData) {
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current)
      setActiveReaction(reactionData)
      reactionTimerRef.current = setTimeout(() => {
        setActiveReaction(null)
        if (handleNextRef.current) {
          handleNextRef.current()
        }
      }, 2200)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current)
    }
  }, [])


  const stepScope = {
    ...fields,
    isFa,
    hasCompletedAnalysis,
    healthImporting,
    handleImportAppleHealth,
    handleListSelect,
  }
  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      data-nodrag
      className="comprehensive-analysis-sheet w-full max-w-xl mx-auto text-start select-none flex-1 flex flex-col min-h-0 h-full overflow-hidden pt-1 pb-1"
    >
      {showQuickComplete ? (
        <header className="analysis-header shrink-0 border-b border-[var(--border)] p-4">
          <button type="button" onClick={handlePrev} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--surface-2)] px-4 text-sm font-bold text-[var(--label-2)]">
            <Icon name="chevronRight" size={15} className="ltr:rotate-180" />
            {t('Back to questions')}
          </button>
        </header>
      ) : <AnalysisHeader
        isFirstStep={isFirstStep && !showQuickComplete}
        isLastStep={isLastStep}
        isQuickMode={isQuickMode}
        step={step}
        setStep={setStep}
        setProfilingMode={setProfilingMode}
        activeStepsList={activeStepsList}
        currentStepPos={currentStepPos}
        currentStepNum={currentStepNum}
        TOTAL_STEPS={TOTAL_STEPS}
        progressPercent={progressPercent}
        currentMeta={currentMeta}
        handleNext={handleNext}
        handlePrev={handlePrev}
        handleClose={handleClose}
        handleResetToStart={handleResetToStart}
        syncCurrentDataToStore={syncCurrentDataToStore}
        mandatory={mandatory}
      />}

      {showQuickComplete ? (
        <main className="analysis-body flex-1 min-h-0 overflow-y-auto px-1 pb-2">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mx-auto flex w-full max-w-sm flex-col items-center gap-5 py-3 text-center"
          >
            <div className="relative grid h-36 w-36 place-items-center" aria-hidden="true">
              <div className="absolute inset-2 rounded-full bg-sky-500/10 ring-1 ring-sky-500/15" />
              <div className="absolute inset-0 rounded-full border border-dashed border-sky-500/20" />
              <motion.img
                src="/assets/health-icons/trophy-award.webp"
                alt=""
                className="relative h-28 w-28 object-contain drop-shadow-[0_12px_12px_rgba(2,132,199,0.2)]"
                animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              />
              <span className="absolute bottom-1 left-0 flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[var(--surface-card)] bg-emerald-500 text-white shadow-sm"><Icon name="check" size={19} /></span>
              <Icon name="sparkles" size={19} className="absolute right-0 top-3 text-sky-500" />
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-black text-emerald-700 dark:text-emerald-400">
                <Icon name="check" size={13} /> {t('Quick step complete')}
              </span>
              <h2 className="text-2xl font-black text-[var(--label)]">{t('Great start!')}</h2>
              <p className="text-sm font-medium leading-7 text-[var(--label-2)]">{t('You completed the {0} quick questions. Finish the rest so BioPad can personalize your plan and recommendations.', fmtNum(QUICK_STEP_INDICES.length))}</p>
            </div>

            <div className="w-full rounded-3xl border border-sky-500/15 bg-sky-500/[0.06] p-4 text-start dark:bg-sky-400/[0.08]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-black text-[var(--label)]">{t('Your full profile')}</div>
                  <div className="mt-1 text-xs font-medium leading-5 text-[var(--label-2)]">{t('Sleep, nutrition, training, and health')}</div>
                </div>
                <span className="shrink-0 rounded-xl bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-black text-sky-700 dark:text-sky-300">{t('{0} questions remaining', fmtNum(REMAINING_STEP_INDICES.length))}</span>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-sky-500/10" role="progressbar" aria-label={t('Questionnaire progress')} aria-valuemin={0} aria-valuemax={FULL_STEP_INDICES.length} aria-valuenow={QUICK_STEP_INDICES.length}>
                <div className="h-full rounded-full bg-gradient-to-l from-sky-500 to-emerald-400" style={{ width: `${QUICK_STEP_INDICES.length / FULL_STEP_INDICES.length * 100}%` }} />
              </div>
              <div className="mt-2 text-xs font-bold text-[var(--label-3)]">{t('{0} of {1} questions', fmtNum(QUICK_STEP_INDICES.length), fmtNum(FULL_STEP_INDICES.length))}</div>
            </div>
          </motion.div>
        </main>
      ) : <AnalysisBody
        step={step}
        stepScope={stepScope}
        activeReaction={activeReaction}
        dismissReactionNow={dismissReactionNow}
        handleNext={handleNext}
      />}

      {showQuickComplete ? (
        <footer className="analysis-footer shrink-0 border-t border-[var(--border)] pt-3 space-y-2">
          <button type="button" onClick={continueFull} className="flex w-full min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#0284C7] px-4 font-black text-white shadow-sm transition active:scale-[0.99]">{t('Complete remaining questions')} <Icon name="chevronLeft" size={15} className="ltr:rotate-180" /></button>
          <button type="button" onClick={() => handleComplete(true)} className="w-full min-h-12 rounded-2xl bg-[var(--surface-2)] px-4 font-bold text-[var(--label-2)] transition active:scale-[0.99]">فعلاً ورود به بیوپاد</button>
        </footer>
      ) : <AnalysisFooter
        step={step}
        isLastStep={isLastStep}
        activeReaction={activeReaction}
        handleNext={handleNext}
        handleComplete={isQuickMode ? handleNext : () => handleComplete(false)}
        dismissReactionNow={dismissReactionNow}
      />}
    </div>
  )
}

function MandatoryComprehensiveBodyAnalysisSheet({ close, onComplete }) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'
  return (
    <ComprehensiveBodyAnalysisSheet
      S={S}
      update={update}
      toast={toast}
      close={close}
      isFa={isFa}
      mandatory
      onComplete={onComplete}
    />
  )
}

export function openMandatoryQuestionnaireSheet({ onComplete } = {}) {
  const ui = useUI.getState()
  if (ui.sheets.some(sh => sh.cls === 'mandatory-questionnaire-sheet')) return
  ui.openSheet(
    close => <MandatoryComprehensiveBodyAnalysisSheet close={close} onComplete={onComplete} />,
    { locked: true, cls: 'mandatory-questionnaire-sheet' }
  )
}

export { ADDONS_STEP_INDEX, DEFERRED_STEPS, QUICK_STEP_INDICES, STEP_HEADERS, LIST_SELECTION_REACTIONS } from './comprehensive/step-presets.js'
export { PersianBirthDatePicker } from './comprehensive/fields.jsx'
