import React from 'react'
import { usePlanComparisonModel } from './plan-comparison/usePlanComparisonModel.js'
import PlanComparisonHeader from './plan-comparison/PlanComparisonHeader.jsx'
import PlanComparisonControls from './plan-comparison/PlanComparisonControls.jsx'
import PlanComparisonOverviewTab from './plan-comparison/PlanComparisonOverviewTab.jsx'
import PlanComparisonWorkoutsTab from './plan-comparison/PlanComparisonWorkoutsTab.jsx'
import PlanComparisonNutritionTab from './plan-comparison/PlanComparisonNutritionTab.jsx'
import PlanComparisonFooter from './plan-comparison/PlanComparisonFooter.jsx'

export default function AdminPlanComparisonModal({
  trainee,
  allTrainees = [],
  onClose,
  onApplyPlanToTrainee,
}) {
  const {
    compareMode,
    setCompareMode,
    selectedHistoryIdx,
    setSelectedHistoryIdx,
    selectedTemplateId,
    setSelectedTemplateId,
    selectedTraineeBId,
    setSelectedTraineeBId,
    activeTab,
    setActiveTab,
    routineBank,
    planA,
    planB,
    statsA,
    statsB,
  } = usePlanComparisonModel({ trainee, allTrainees })

  return (
    <div
      className="adm-modal"
      style={{
        width: 'min(96vw, 980px)',
        maxHeight: 'min(92vh, calc(100dvh - 24px))',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        direction: 'rtl',
      }}
    >
      {/* Header */}
      <PlanComparisonHeader trainee={trainee} onClose={onClose} />

      <PlanComparisonControls
        trainee={trainee}
        allTrainees={allTrainees}
        routineBank={routineBank}
        compareMode={compareMode}
        setCompareMode={setCompareMode}
        selectedHistoryIdx={selectedHistoryIdx}
        setSelectedHistoryIdx={setSelectedHistoryIdx}
        selectedTemplateId={selectedTemplateId}
        setSelectedTemplateId={setSelectedTemplateId}
        selectedTraineeBId={selectedTraineeBId}
        setSelectedTraineeBId={setSelectedTraineeBId}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Content Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
        {activeTab === 'overview' && (
          <PlanComparisonOverviewTab statsA={statsA} statsB={statsB} planB={planB} compareMode={compareMode} />
        )}

        {activeTab === 'workouts' && (
          <PlanComparisonWorkoutsTab planA={planA} planB={planB} />
        )}

        {activeTab === 'nutrition' && (
          <PlanComparisonNutritionTab statsA={statsA} statsB={statsB} />
        )}
      </div>

      {/* Footer Actions */}
      <PlanComparisonFooter
        planB={planB}
        trainee={trainee}
        onClose={onClose}
        onApplyPlanToTrainee={onApplyPlanToTrainee}
      />
    </div>
  )
}