import { useState, useMemo, useEffect, useRef, useCallback } from 'react'

import { profileOf, getFirstIncompleteStep, getQuestionnaireStats } from '@shared/lib/profile/profile-model.js'

import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

import { QUICK_STEP_INDICES, STEP_HEADERS, LIST_SELECTION_REACTIONS } from './comprehensive/step-presets.js'

import { useHealthImport } from './comprehensive/health-import.js'

import { useAnalysisForm } from './comprehensive/use-analysis-form.js'

import { completeBodyAnalysis } from './comprehensive/complete-analysis.js'

import { AnalysisHeader } from './comprehensive/AnalysisHeader.jsx'

import { AnalysisBody } from './comprehensive/AnalysisBody.jsx'

import { AnalysisFooter } from './comprehensive/AnalysisFooter.jsx'

import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'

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
  isFa = true,
  startAtStep = null,
  mode = 'full',
  mandatory = false,
  onComplete,
}) {
  const user = useStore(s => s.user)
  const currentProfile = useMemo(() => profileOf(S, user), [S, user])

  const hasCompletedAnalysis = useMemo(() => {
    return Boolean(
      currentProfile?.fullAnalysisDone ||
      currentProfile?.deepProfileDone ||
      getQuestionnaireStats(currentProfile)?.isComplete
    )
  }, [currentProfile])

  const [profilingMode, setProfilingMode] = useState(mode || 'full') // 'quick' | 'full'
  const isQuickMode = profilingMode === 'quick'

  const activeStepsList = useMemo(() => {
    return isQuickMode ? QUICK_STEP_INDICES : Array.from({ length: 17 }, (_, i) => i)
  }, [isQuickMode])

  // Current Step: 0 to 16 (display 1 to 17) - Auto resume to first unfilled step if startAtStep is null/undefined
  const initialStep = useMemo(() => {
    if (typeof startAtStep === 'number' && startAtStep >= 0 && startAtStep < 17) {
      return startAtStep
    }
    const firstIncomplete = getFirstIncompleteStep(currentProfile)
    if (isQuickMode && !QUICK_STEP_INDICES.includes(firstIncomplete)) {
      return QUICK_STEP_INDICES.find(idx => idx >= firstIncomplete) ?? 0
    }
    return firstIncomplete
  }, [startAtStep, currentProfile, isQuickMode])

  const [step, setStep] = useState(initialStep)

  const { fields, draft, syncCurrentDataToStore } = useAnalysisForm({ currentProfile, update })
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
    category: isFa ? 'آنالیز بدن' : 'Body Analysis',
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
    if (isQuickMode) {
      const prevPos = Math.max(0, currentStepPos - 1)
      setStep(activeStepsList[prevPos])
    } else {
      setStep(s => Math.max(0, s - 1))
    }
  }

  const handleNext = () => {
    vibrate(8)
    syncCurrentDataToStore()
    if (isQuickMode) {
      if (currentStepPos >= activeStepsList.length - 1) {
        handleComplete()
        return
      }
      const nextPos = Math.min(activeStepsList.length - 1, currentStepPos + 1)
      setStep(activeStepsList[nextPos])
    } else {
      setStep(s => Math.min(TOTAL_STEPS - 1, s + 1))
    }
  }

  // Handle Final Submit
  function handleComplete() {
    completeBodyAnalysis({ update, sync: syncCurrentDataToStore, draft, currentProfile, isFa, toast, close, onComplete })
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
      dir="rtl"
      data-nodrag
      className="comprehensive-analysis-sheet w-full max-w-xl mx-auto text-start select-none flex-1 flex flex-col min-h-0 h-full overflow-hidden pt-1 pb-1"
    >
      <AnalysisHeader
        isFirstStep={isFirstStep}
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
      />

      <AnalysisBody
        step={step}
        stepScope={stepScope}
        activeReaction={activeReaction}
        dismissReactionNow={dismissReactionNow}
        handleNext={handleNext}
      />

      <AnalysisFooter
        step={step}
        isLastStep={isLastStep}
        activeReaction={activeReaction}
        handleNext={handleNext}
        handleComplete={handleComplete}
        dismissReactionNow={dismissReactionNow}
      />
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

export { DEFERRED_STEPS, QUICK_STEP_INDICES, STEP_HEADERS, LIST_SELECTION_REACTIONS } from './comprehensive/step-presets.js'
export { PersianBirthDatePicker } from './comprehensive/fields.jsx'
