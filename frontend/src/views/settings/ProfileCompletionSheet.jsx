import React from 'react'
import ComprehensiveBodyAnalysisSheet from '@domains/weight/components/ComprehensiveBodyAnalysisSheet.jsx'

/**
 * Interactive Profile Completion Questionnaire («تکمیل پروفایل و آنالیز جامع بدن»)
 * Replaced and connected with the comprehensive 18-step physiological and biometric engine.
 */
export default function ProfileCompletionSheet(props) {
  return <ComprehensiveBodyAnalysisSheet {...props} />
}
