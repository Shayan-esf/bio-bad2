import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { getMergedProfile } from '@shared/lib/profile/profile-sync.js'
import {
  EATING_PATTERN_QUESTIONS,
  EATING_SAFETY_QUESTIONS,
  WELLBEING_QUESTIONS,
  isAssessmentComplete,
  calculateEatingPatternScore,
} from '../../lib/eating-assessment/eating-assessment-model.js'
import EatingAssessmentSheet from './EatingAssessmentSheet.jsx'
import EatingAssessmentReportModal from './EatingAssessmentReportModal.jsx'

const TOTAL_QUESTIONS = EATING_PATTERN_QUESTIONS.length
  + EATING_SAFETY_QUESTIONS.length
  + WELLBEING_QUESTIONS.length

const CARD_SURFACE = 'rounded-3xl bg-white bg-[radial-gradient(ellipse_at_top_right,var(--color-emerald-100),transparent_65%)] shadow-sm dark:bg-slate-900 dark:bg-[radial-gradient(ellipse_at_top_right,var(--color-emerald-950),transparent_65%)]'

const COPY = {
  goalLoss: '\u06a9\u0627\u0647\u0634 \u0648\u0632\u0646',
  goalHealth: '\u062a\u0646\u0627\u0633\u0628 \u0648 \u0633\u0644\u0627\u0645\u062a\u06cc',
  completed: '\u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u062a\u063a\u0630\u06cc\u0647 \u062a\u06a9\u0645\u06cc\u0644 \u0634\u062f\u0647',
  score: '\u0627\u0645\u062a\u06cc\u0627\u0632 \u0627\u0644\u06af\u0648\u06cc \u062a\u063a\u0630\u06cc\u0647',
  personalized: '\u067e\u0627\u0633\u062e\u200c\u0647\u0627\u06cc\u062a \u0628\u0647 \u0634\u062e\u0635\u06cc\u200c\u0633\u0627\u0632\u06cc \u0628\u0647\u062a\u0631 \u0628\u0631\u0646\u0627\u0645\u0647 \u063a\u0630\u0627\u06cc\u06cc \u06a9\u0645\u06a9 \u0645\u06cc\u200c\u06a9\u0646\u062f',
  report: '\u06af\u0632\u0627\u0631\u0634',
  resumeTitle: '\u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u062a\u063a\u0630\u06cc\u0647\u200c\u0627\u062a \u0646\u06cc\u0645\u0647\u200c\u06a9\u0627\u0631\u0647 \u0645\u0627\u0646\u062f\u0647',
  startTitle: '\u0628\u0631\u0646\u0627\u0645\u0647 \u063a\u0630\u0627\u06cc\u06cc\u200c\u0627\u062a \u0631\u0627 \u0634\u062e\u0635\u06cc\u200c\u062a\u0631 \u06a9\u0646',
  saved: '\u067e\u0627\u0633\u062e\u200c\u0647\u0627\u06cc\u062a \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f\u0647\u200c\u0627\u0646\u062f\u061b \u0647\u0631 \u0648\u0642\u062a \u0622\u0645\u0627\u062f\u0647\u200c\u0627\u06cc \u0627\u0632 \u0647\u0645\u0627\u0646\u200c\u062c\u0627 \u0627\u062f\u0627\u0645\u0647 \u0628\u062f\u0647',
  intro: '\u0628\u0627 \u0686\u0646\u062f \u067e\u0631\u0633\u0634 \u06a9\u0648\u062a\u0627\u0647 \u062f\u0631\u0628\u0627\u0631\u0647 \u0639\u0627\u062f\u062a\u200c\u0647\u0627\u06cc \u063a\u0630\u0627\u06cc\u06cc\u060c \u0627\u06cc\u0645\u0646\u06cc \u062a\u063a\u0630\u06cc\u0647 \u0648 \u062d\u0627\u0644\u200c\u0648\u0647\u0648\u0627\u06cc\u062a\u060c \u067e\u06cc\u0634\u0646\u0647\u0627\u062f \u0631\u0698\u06cc\u0645 \u0631\u0627 \u0645\u062a\u0646\u0627\u0633\u0628\u200c\u062a\u0631 \u06a9\u0646',
  remaining: '\u067e\u0627\u0633\u062e \u062f\u06cc\u06af\u0631 \u0645\u0627\u0646\u062f\u0647 \u062a\u0627 \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u06a9\u0627\u0645\u0644 \u0634\u0648\u062f',
  resume: '\u0627\u062f\u0627\u0645\u0647 \u067e\u0631\u0633\u0634\u200c\u0646\u0627\u0645\u0647',
  begin: '\u0634\u0631\u0648\u0639 \u0627\u0631\u0632\u06cc\u0627\u0628\u06cc \u062a\u063a\u0630\u06cc\u0647',
  answers: '\u067e\u0627\u0633\u062e \u0627\u0632',
  progress: '\u067e\u06cc\u0634\u0631\u0641\u062a \u067e\u0631\u0633\u0634\u200c\u0646\u0627\u0645\u0647',
}

function countAnswered(assessment = {}) {
  const countValues = (questions, answers, isAnswered) => questions.reduce(
    (count, question) => count + (isAnswered(answers?.[question.id]) ? 1 : 0),
    0,
  )

  return countValues(EATING_PATTERN_QUESTIONS, assessment.pattern, value => (
    value !== undefined && value !== null && Number.isFinite(Number(value))
  )) + countValues(EATING_SAFETY_QUESTIONS, assessment.safety, value => (
    typeof value === 'boolean'
  )) + countValues(WELLBEING_QUESTIONS, assessment.wellbeing, value => (
    value !== undefined && value !== null && Number.isFinite(Number(value))
  ))
}

export default function DietAssessmentCta({ className = '' }) {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const openSheet = useUI(s => s.openSheet)
  const profile = getMergedProfile(S, user)
  const assessment = profile.eatingAssessment || {}
  const allAnswered = isAssessmentComplete(assessment)
  const isDone = allAnswered && Boolean(assessment.completedAt)
  const answeredCount = countAnswered(assessment)
  const progress = Math.round((answeredCount / TOTAL_QUESTIONS) * 100)

  const handleOpenSheet = () => {
    openSheet(close => <EatingAssessmentSheet close={close} />)
  }

  const handleOpenReport = () => {
    openSheet(close => (
      <EatingAssessmentReportModal
        assessmentData={assessment}
        profileGoal={profile.goal === 'fat_loss' ? COPY.goalLoss : COPY.goalHealth}
        motivationScore={9}
        onClose={close}
        onGoHome={close}
      />
    ))
  }

  if (isDone) {
    const patternScore = calculateEatingPatternScore(assessment.pattern)
    return (
      <section className={`${CARD_SURFACE} p-3.5 sm:p-4 ${className}`} dir="rtl">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300">
            <Icon name="checkCircle" style={{ fontSize: 18 }} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h3 className="text-sm font-bold leading-6 text-slate-900 dark:text-slate-100">{COPY.completed}</h3>
              <span className="text-xs text-emerald-800 dark:text-emerald-300">
                {COPY.score}: {toPersianDigits(patternScore.percentage)}٪
              </span>
            </div>
            <p className="mt-0.5 text-xs leading-5 text-slate-600 dark:text-slate-300">{COPY.personalized}</p>
          </div>
          <button
            type="button"
            onClick={handleOpenReport}
            className="min-h-10 shrink-0 rounded-xl border border-emerald-300 bg-white px-3 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-50 active:scale-[0.98] dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-200 dark:hover:bg-emerald-950"
          >
            {COPY.report}
          </button>
        </div>
      </section>
    )
  }

  const hasStarted = answeredCount > 0
  return (
    <section className={`${CARD_SURFACE} p-4 sm:p-5 ${className}`} dir="rtl">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300">
          <Icon name="utensils" style={{ fontSize: 19 }} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="text-sm font-bold leading-6 text-slate-900 dark:text-slate-100">
              {allAnswered ? 'ارزیابی آماده ثبت نهایی است' : hasStarted ? COPY.resumeTitle : COPY.startTitle}
            </h3>
            {hasStarted && (
              <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-800 dark:bg-teal-950/70 dark:text-teal-200">
                {toPersianDigits(answeredCount)} {COPY.answers} {toPersianDigits(TOTAL_QUESTIONS)}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300 sm:text-[13px]">
            {allAnswered ? 'پاسخ‌ها ذخیره شده‌اند. ارزیابی را ثبت کن تا گزارش را ببینی.' : hasStarted ? COPY.saved : COPY.intro}
          </p>
          {hasStarted && (
            <div className="mt-3" aria-label={COPY.progress}>
              <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-teal-600 transition-[width] duration-200 dark:bg-teal-400"
                  style={{ width: progress + '%' }}
                />
              </div>
              <p className="mt-1.5 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
                {allAnswered ? 'همه پرسش‌ها پاسخ داده شده' : toPersianDigits(TOTAL_QUESTIONS - answeredCount) + ' ' + COPY.remaining}
              </p>
            </div>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={handleOpenSheet}
        className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-teal-800 active:scale-[0.99] dark:bg-teal-600 dark:hover:bg-teal-500 sm:w-auto sm:min-w-48"
      >
        <span>{allAnswered ? 'رفتن به ثبت نهایی' : hasStarted ? COPY.resume : COPY.begin}</span>
        <Icon name="chevronLeft" style={{ fontSize: 15 }} />
      </button>
    </section>
  )
}
