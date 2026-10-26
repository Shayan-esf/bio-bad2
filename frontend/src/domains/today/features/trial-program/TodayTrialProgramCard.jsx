import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'
import { profileOf } from '../../../../lib/profile/profile-model.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { vibrate } from '../../../../lib/app/sound.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import { getTrialPlanSummary, applyTrialPlanToStore, savePlanToRoutineBank } from '../../../../lib/workout/trial-plan.js'
import TrialProgramPreviewModal from './TrialProgramPreviewModal.jsx'
import RoutineBankSheet from './RoutineBankSheet.jsx'
import OnboardingQuestionnaireView from '../../../../views/auth/OnboardingQuestionnaireView.jsx'

export default function TodayTrialProgramCard({ S, nav, onDismiss }) {
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const pushState = useStore(s => s.pushState)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const isFa = baseLang(getLang()) === 'fa'
  const isGuest = !user || (typeof window !== 'undefined' && localStorage.getItem('gym_guest') === '1')
  const profile = useMemo(() => profileOf(S, user), [S, user])
  const summary = useMemo(() => getTrialPlanSummary(profile, S), [profile, S])

  const [previewOpen, setPreviewOpen] = useState(false)
  const [isImporting, setIsImporting] = useState(false)

  // Has the user provided any questionnaire or profile preferences?
  const hasQuestionnaireAnswers = Boolean(
    profile.goal ||
    profile.workoutDaysPerWeek ||
    profile.onboardingDone ||
    profile.deepProfileDone ||
    profile.heightCm ||
    profile.specialty
  )

  // Handle 1-click import of trial program
  const handleImportPlan = async () => {
    try {
      setIsImporting(true)
      vibrate?.(30)
      const success = applyTrialPlanToStore(update, summary.rawPlan, toast, isFa)
      if (success && user) {
        try {
          await pushState()
        } catch {}
      }
    } finally {
      setIsImporting(false)
    }
  }

  // Handle saving to routine bank without overriding calendar
  const handleSaveToBank = async () => {
    vibrate?.(25)
    const success = savePlanToRoutineBank(update, summary.rawPlan, toast, isFa)
    if (success && user) {
      try {
        await pushState()
      } catch {}
    }
  }

  // Open Routine Bank sheet
  const openRoutineBank = () => {
    openSheet(close => <RoutineBankSheet close={close} />)
  }

  // Open the onboarding questionnaire sheet to answer questions or modify preferences
  const openQuestionnaireSheet = () => {
    openSheet(close => (
      <OnboardingQuestionnaireView
        isSheet
        close={close}
        onComplete={() => {
          close()
          toast(isFa ? 'مشخصات بروز شد؛ برنامه آزمایشی شما تنظیم گردید.' : 'Profile updated!')
        }}
      />
    ))
  }

  return (
    <>
      <section
        data-tone="blue"
        className="card card-activity mb-4 p-4 rounded-2xl bg-gradient-to-br from-[#0284C7]/10 via-[var(--surface-1)] to-[var(--surface-1)] border border-[#0284C7]/25 shadow-xs relative overflow-hidden transition-all text-start"
      >
        {/* Top Header Badge & Actions */}
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="min-w-0">
            {/* Status Chip */}
            <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#0284C7]/15 text-[#0284C7] dark:text-sky-300">
                <Icon name="sparkles" style={{ fontSize: 11 }} />
                <span>
                  {hasQuestionnaireAnswers
                    ? 'پیشنهاد اختصاصی پرسش‌نامه'
                    : isGuest
                    ? 'کاربر مهمان'
                    : 'شروع تمرین'}
                </span>
              </span>
              {hasQuestionnaireAnswers && summary.goalLabel ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5">
                  <span>هدف: {summary.goalLabel}</span>
                </span>
              ) : (
                <span className="text-[11px] text-[var(--label-3)] font-medium">
                  هنوز برنامه‌ای تنظیم نشده
                </span>
              )}
            </div>

            {/* Main Headline */}
            <h2 className="text-base sm:text-lg font-black text-[var(--label)] m-0 tracking-tight leading-snug">
              برنامه اولی و آزمایشی خودت رو بذار
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-[#0284C7]/15 text-[#0284C7] dark:text-sky-400 flex items-center justify-center shrink-0">
              <Icon name="dumbbell" style={{ fontSize: 16 }} />
            </div>
            {onDismiss && (
              <button
                type="button"
                onClick={onDismiss}
                className="w-7 h-7 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-3)] hover:text-[var(--label)] flex items-center justify-center text-xs cursor-pointer transition-colors"
                title="بستن"
                aria-label="بستن"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Concise Pitch */}
        <p className="text-xs text-[var(--label-2)] leading-relaxed m-0 mb-3">
          {hasQuestionnaireAnswers
            ? `${summary.title} • ${toPersianDigits(summary.daysCount)} روز در هفته، سبک و جلسات ~${toPersianDigits(summary.sessionMinutes)} دقیقه‌ای.`
            : 'برای ساخت برنامه متناسب با اهدافت به چند سوال کوتاه پاسخ بده، یا با یک کلیک همین برنامه ۳ روزه استاندارد را فعال کن.'}
        </p>

        {/* Compact, Clean Action Buttons */}
        {!hasQuestionnaireAnswers ? (
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <button
                type="button"
                onClick={openQuestionnaireSheet}
                className="flex-1 h-10 px-3.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] active:scale-[0.98] text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Icon name="sparkles" style={{ fontSize: 13 }} />
                <span>تکمیل پرسش‌نامه و دریافت برنامه (۱ دقیقه)</span>
              </button>

              <button
                type="button"
                disabled={isImporting}
                onClick={handleImportPlan}
                className="h-10 px-3.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] border border-black/5 dark:border-white/5 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
              >
                <Icon name="bolt" style={{ fontSize: 13 }} className="text-[#0284C7]" />
                <span>{isImporting ? 'در حال فعال‌سازی...' : 'شروع سریع ۳ روزه'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-0.5 text-[11px] text-[var(--label-3)]">
              <span>می‌خواهی بر اساس روز، تجهیزات یا مفاصل انتخاب کنی؟</span>
              <button
                type="button"
                onClick={openRoutineBank}
                className="text-[#0284C7] dark:text-sky-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
              >
                <Icon name="dumbbell" style={{ fontSize: 11 }} />
                <span>بانک برنامه‌ها</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <button
              type="button"
              disabled={isImporting}
              onClick={handleImportPlan}
              className="flex-1 h-10 px-3.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] active:scale-[0.98] text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer disabled:opacity-50 min-w-[140px]"
            >
              <Icon name="bolt" style={{ fontSize: 13 }} />
              <span>{isImporting ? 'در حال فعال‌سازی...' : 'ایمپورت و فعال‌سازی برنامه'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="h-10 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <Icon name="list" style={{ fontSize: 12 }} />
              <span>حرکات</span>
            </button>

            <button
              type="button"
              onClick={openRoutineBank}
              className="h-10 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[#0284C7] dark:text-sky-400 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
              title="بانک برنامه‌های تمرینی"
            >
              <Icon name="dumbbell" style={{ fontSize: 12 }} />
              <span>بانک</span>
            </button>

            <button
              type="button"
              onClick={openQuestionnaireSheet}
              className="h-10 px-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
              title="ویرایش پرسش‌نامه"
            >
              <Icon name="pencil" style={{ fontSize: 11 }} />
              <span>ویرایش</span>
            </button>
          </div>
        )}
      </section>

      {/* Routine & Exercise Preview Modal */}
      <TrialProgramPreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        summary={summary}
        onImport={handleImportPlan}
        onSaveToBank={handleSaveToBank}
        isFa={isFa}
      />
    </>
  )
}
