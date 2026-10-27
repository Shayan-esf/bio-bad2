import React from 'react'
import { motion } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import { useUI } from '../../../../store/ui/useUI.js'
import ComprehensiveBodyAnalysisSheet from '../../../../views/settings/ComprehensiveBodyAnalysisSheet.jsx'

export default function BodyAnalysisCtaBanner({
  S,
  update,
  isFa = true,
}) {
  const profile = S?.profile || {}
  const isDone = Boolean(profile.fullAnalysisDone)

  // When profile/analysis completed, user doesn't want this banner or start button
  if (isDone) {
    return null
  }

  const openSheet = (stepIndex = null) => {
    useUI.getState().openSheet(close => (
      <ComprehensiveBodyAnalysisSheet
        S={S}
        update={update}
        close={close}
        isFa={isFa}
        startAtStep={stepIndex}
      />
    ))
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full rounded-2xl p-3 sm:p-3.5 mb-4 bg-amber-500/10 border border-amber-500/25 flex items-center justify-between gap-3 text-start relative overflow-hidden"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Icon name="sparkles" style={{ fontSize: 16 }} />
        </div>
        <div className="min-w-0">
          <div className="text-[12.5px] font-black text-[var(--label)] truncate">
            {isFa ? 'تکمیل مشخصات و سوالات فیزیولوژی' : 'Complete Biometric Questionnaire'}
          </div>
          <div className="text-[11px] text-[var(--label-2)] truncate">
            {isFa ? 'برای فعال‌سازی کامل کارنامه متابولیک و درصد چربی' : 'To activate body composition and metabolic report'}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => openSheet()}
        className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 font-black text-[11.5px] flex items-center gap-1.5 shrink-0 cursor-pointer transition-all shadow-2xs active:scale-95"
      >
        <Icon name="edit" style={{ fontSize: 13 }} />
        <span>{isFa ? 'تکمیل سوالات' : 'Answer'}</span>
      </button>
    </motion.div>
  )
}
