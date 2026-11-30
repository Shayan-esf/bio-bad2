import React, { useEffect, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { vibrate } from '@app/lib/sound.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { syncProfileFields, getMergedProfile } from '@shared/lib/profile/profile-sync.js'
import {
  EATING_PATTERN_QUESTIONS,
  EATING_SAFETY_QUESTIONS,
  WELLBEING_QUESTIONS,
  isAssessmentComplete,
} from '../../lib/eating-assessment/eating-assessment-model.js'
import EatingPatternSlider from './EatingPatternSlider.jsx'
import EatingSafetyCard from './EatingSafetyCard.jsx'
import WellbeingSlider from './WellbeingSlider.jsx'
import EatingAssessmentReportModal from './EatingAssessmentReportModal.jsx'
import './eating-assessment-sheet.css'

const TABS = [
  { id: 'pattern', title: 'الگوی غذا خوردن', icon: 'flame', questions: EATING_PATTERN_QUESTIONS },
  { id: 'safety', title: 'ایمنی غذا خوردن', icon: 'shield', questions: EATING_SAFETY_QUESTIONS },
  { id: 'wellbeing', title: 'بهزیستی', icon: 'sun', questions: WELLBEING_QUESTIONS },
]

export default function EatingAssessmentSheet({
  initialTab = 'pattern',
  close,
  onComplete,
}) {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const profile = getMergedProfile(S, user)
  const savedAssessment = profile.eatingAssessment || {}

  const [activeTab, setActiveTab] = useState(initialTab)
  const [patternAnswers, setPatternAnswers] = useState(savedAssessment.pattern || {})
  const [safetyAnswers, setSafetyAnswers] = useState(savedAssessment.safety || {})
  const [wellbeingAnswers, setWellbeingAnswers] = useState(savedAssessment.wellbeing || {})
  const [showReport, setShowReport] = useState(false)

  // Handlers for individual answer updates
  const handlePatternChange = (qId, val) => {
    setPatternAnswers(prev => ({ ...prev, [qId]: val }))
  }

  const handleSafetyChange = (qId, val) => {
    setSafetyAnswers(prev => ({ ...prev, [qId]: val }))
  }

  const handleWellbeingChange = (qId, val) => {
    setWellbeingAnswers(prev => ({ ...prev, [qId]: val }))
  }

  const pendingSave = useRef(null)
  const lastSaved = useRef([patternAnswers, safetyAnswers, wellbeingAnswers])
  const answers = { pattern: patternAnswers, safety: safetyAnswers, wellbeing: wellbeingAnswers }
  const counts = Object.fromEntries(TABS.map(({ id, questions }) => [
    id,
    questions.filter(q => id === 'safety'
      ? typeof answers[id][q.id] === 'boolean'
      : answers[id][q.id] != null).length,
  ]))
  const totalAnswered = Object.values(counts).reduce((sum, count) => sum + count, 0)
  const totalQuestions = TABS.reduce((sum, tab) => sum + tab.questions.length, 0)
  const progress = Math.round(totalAnswered * 100 / totalQuestions)
  const allDone = isAssessmentComplete(answers)

  useEffect(() => {
    if (!totalAnswered
      || (patternAnswers === lastSaved.current[0] && safetyAnswers === lastSaved.current[1]
        && wellbeingAnswers === lastSaved.current[2])) return undefined

    const draft = {
      pattern: patternAnswers,
      safety: safetyAnswers,
      wellbeing: wellbeingAnswers,
      ...(savedAssessment.completedAt && { completedAt: savedAssessment.completedAt }),
    }
    const save = () => {
      clearTimeout(timeout)
      pendingSave.current = null
      lastSaved.current = [patternAnswers, safetyAnswers, wellbeingAnswers]
      syncProfileFields({ eatingAssessment: draft }, update)
    }
    const timeout = setTimeout(save, 350)
    pendingSave.current = { save, cancel: () => clearTimeout(timeout) }

    return () => clearTimeout(timeout)
  }, [patternAnswers, safetyAnswers, wellbeingAnswers, totalAnswered, update,
    savedAssessment.completedAt])

  useEffect(() => () => pendingSave.current?.save(), [])

  const handleClose = () => {
    pendingSave.current?.save()
    close()
  }

  const handleSave = () => {
    if (!totalAnswered) return
    vibrate(15)
    if (!allDone) {
      pendingSave.current?.save()
      toast('پاسخ‌ها ذخیره شد؛ هر وقت خواستی ادامه بده')
      close()
      return
    }
    pendingSave.current?.cancel()
    pendingSave.current = null
    lastSaved.current = [patternAnswers, safetyAnswers, wellbeingAnswers]
    const completed = { ...answers, completedAt: savedAssessment.completedAt || new Date().toISOString() }
    syncProfileFields({ eatingAssessment: completed }, update)
    toast('ارزیابی ثبت شد')
    onComplete?.(completed)
    setShowReport(true)
  }

  const handleTabSwitch = tabId => {
    if (tabId === activeTab) return
    vibrate(8)
    setActiveTab(tabId)
  }

  // If in report mode, render completion report modal
  if (showReport) {
    return (
      <EatingAssessmentReportModal
        assessmentData={answers}
        profileGoal={profile.goal ? (profile.goal === 'fat_loss' ? 'کاهش وزن سالم' : 'تناسب اندام و سلامت') : 'کاهش وزن سالم'}
        motivationScore={9}
        onClose={close}
        onGoHome={close}
      />
    )
  }

  return (
    <div className="eating-assessment-sheet mx-auto flex w-full max-w-lg flex-1 min-h-0 flex-col select-none" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0 pb-2 mb-2 border-b border-black/5 dark:border-white/10">
        <div>
          <h2 className="text-[17px] font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            ارزیابی الگوی تغذیه و بهزیستی
          </h2>
          <p className="text-[11.5px] text-slate-500 dark:text-slate-400 mt-0.5">
            شناخت رفتارهای هیجانی، ایمنی و آرامش ذهنی در کنترل غذا
          </p>
        </div>
        <button
          type="button"
          onClick={handleClose}
          className="size-11 shrink-0 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          aria-label="بستن"
        >
          <Icon name="x" style={{ fontSize: 16 }} />
        </button>
      </div>

      <div className="mb-3 shrink-0">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <span>{toPersianDigits(totalAnswered)} از {toPersianDigits(totalQuestions)} پاسخ</span>
          <span className="tabular-nums text-emerald-700 dark:text-emerald-300">{toPersianDigits(progress)}٪</span>
        </div>
        <div role="progressbar" aria-label="پیشرفت ارزیابی" aria-valuemin={0} aria-valuemax={totalQuestions} aria-valuenow={totalAnswered}
          className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
          <div className="h-full rounded-full bg-emerald-500 motion-safe:transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      </div>
      {/* Segmented Tab Navigation */}
      <div className="grid shrink-0 grid-cols-3 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl mb-2">
        {TABS.map(tab => {
          const isSelected = activeTab === tab.id
          const isSectionDone = counts[tab.id] === tab.questions.length

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabSwitch(tab.id)}
              aria-pressed={isSelected}
              className={`min-h-10 px-1 rounded-lg text-[12px] font-bold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                isSelected
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-1">
                <Icon name={tab.icon} style={{ fontSize: 13 }} />
                <span>{tab.title}</span>
                {isSectionDone && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* Tab Contents */}
      <div key={activeTab} data-nodrag className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-0.5 pb-3">
        {/* Tab 1: Pattern */}
        {activeTab === 'pattern' && (
          <div className="space-y-3.5">
            <div className="text-[12px] text-slate-500 dark:text-slate-400 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl">
              میزان اطمینان خود از ۰ (اصلاً اطمینان ندارم) تا ۱۰ (کاملاً اطمینان دارم) را در موقعیت‌های زیر مشخص کنید:
            </div>
            {EATING_PATTERN_QUESTIONS.map((q, idx) => (
              <EatingPatternSlider
                key={q.id}
                question={q}
                value={patternAnswers[q.id]}
                onChange={val => handlePatternChange(q.id, val)}
                index={idx}
                total={EATING_PATTERN_QUESTIONS.length}
              />
            ))}
          </div>
        )}

        {/* Tab 2: Safety */}
        {activeTab === 'safety' && (
          <div className="space-y-3.5">
            <div className="text-[12px] text-slate-500 dark:text-slate-400 bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl">
              این پرسش‌ها به شناسایی و ایمنی سلامت رفتاری شما در برابر رژیم‌های سخت‌گیرانه کمک می‌کند:
            </div>
            {EATING_SAFETY_QUESTIONS.map((q, idx) => (
              <EatingSafetyCard
                key={q.id}
                question={q}
                value={safetyAnswers[q.id]}
                onChange={val => handleSafetyChange(q.id, val)}
                index={idx}
                total={EATING_SAFETY_QUESTIONS.length}
              />
            ))}
          </div>
        )}

        {/* Tab 3: Wellbeing */}
        {activeTab === 'wellbeing' && (
          <div className="space-y-3.5">
            <div className="text-[12px] text-slate-500 dark:text-slate-400 bg-sky-500/10 border border-sky-500/20 p-2.5 rounded-xl">
              وضعیت سرزندگی، خواب و نشاط روحی خود را در دو هفته اخیر مشخص کنید:
            </div>
            {WELLBEING_QUESTIONS.map((q, idx) => (
              <WellbeingSlider
                key={q.id}
                question={q}
                value={wellbeingAnswers[q.id]}
                onChange={val => handleWellbeingChange(q.id, val)}
                index={idx}
                total={WELLBEING_QUESTIONS.length}
              />
            ))}
          </div>
        )}
      </div>

      <footer className="shrink-0 border-t border-slate-200/80 pt-2 dark:border-white/10">
        <p className="mb-2 text-center text-xs font-medium text-slate-600 dark:text-slate-300" aria-live="polite">
          {allDone
            ? 'همه پرسش‌ها پاسخ داده شد'
            : totalAnswered > 0
              ? `${toPersianDigits(totalQuestions - totalAnswered)} پاسخ تا تکمیل ارزیابی`
              : 'برای ثبت، ابتدا یک پاسخ انتخاب کن'}
        </p>
        <div className="flex gap-2">
          {!allDone && counts[activeTab] === TABS.find(tab => tab.id === activeTab).questions.length && (
            <button type="button"
              onClick={() => handleTabSwitch(TABS.find(tab => counts[tab.id] < tab.questions.length).id)}
              className="min-h-11 rounded-xl border border-emerald-600/30 px-3 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              بخش بعدی
            </button>
          )}
          <button type="button" onClick={handleSave} disabled={!totalAnswered}
            className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-3 text-sm font-bold text-white transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-600 dark:disabled:bg-slate-800 dark:disabled:text-slate-300">
            <Icon name="check" size={16} />
            {allDone ? 'ثبت نهایی و مشاهده گزارش' : 'ذخیره پاسخ‌ها'}
          </button>
        </div>
      </footer>
    </div>
  )
}
