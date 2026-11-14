import React from 'react'
import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { useUI } from '@store/ui/useUI.js'
import ComprehensiveBodyAnalysisSheet from '../../components/ComprehensiveBodyAnalysisSheet.jsx'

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
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="card card-blue mb-4"
    >
      <div className="flex items-start gap-3">
        <CardIcon name="sparkles" tone="blue" size="sm" className="mt-0.5" />
        <div className="min-w-0 flex-1">
          <h3 className="text-[13px] font-black text-[var(--label)] m-0 leading-tight">
            {isFa ? 'تکمیل مشخصات و سوالات فیزیولوژی' : 'Complete Biometric Questionnaire'}
          </h3>
          <p className="text-[11px] text-[var(--label-2)] mt-1 mb-0 leading-relaxed">
            {isFa ? 'برای فعال‌سازی کامل کارنامه متابولیک و درصد چربی' : 'To activate body composition and metabolic report'}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => openSheet()}
        className="mt-3 w-full h-11 rounded-xl bg-[var(--primary-action)] text-[var(--on-primary)] font-black text-[12px] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-transform active:scale-[0.98]"
      >
        <Icon name="pencil" size={14} />
        <span>{isFa ? 'تکمیل سوالات' : 'Answer Questions'}</span>
      </button>
    </motion.section>
  )
}
