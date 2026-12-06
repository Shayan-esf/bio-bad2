import React, { useEffect, useRef } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

import WorkoutBuilderSection from '@domains/coaching/features/workout-builder/WorkoutBuilderSection.jsx'
import TraineePhysiologySection from '@domains/coaching/features/body-analysis/TraineePhysiologySection.jsx'
import TraineeMilestoneRoadmapSection from '@domains/coaching/features/milestone-roadmap/TraineeMilestoneRoadmapSection.jsx'
import TraineeMuscleAnalyticsSection from '@domains/coaching/features/muscle-analytics/TraineeMuscleAnalyticsSection.jsx'
import TraineeVisionAnalyticsSection from '@domains/coaching/features/vision-analytics/TraineeVisionAnalyticsSection.jsx'
import NutritionPrescriptionSection from '@domains/coaching/features/nutrition-prescriptions/NutritionPrescriptionSection.jsx'
import CoachFeedbackChatSection from '@domains/coaching/features/feedback-chat/CoachFeedbackChatSection.jsx'
import CoachGymMembershipSection from '@domains/coaching/features/gym-membership/CoachGymMembershipSection.jsx'
import ProgressPhotosReviewSection from '@domains/coaching/features/progress-photos-review/ProgressPhotosReviewSection.jsx'
import TraineeCheckinsSection from '@domains/coaching/features/checkins/TraineeCheckinsSection.jsx'
import TuitionBillingSection from '@domains/coaching/features/tuition-billing/TuitionBillingSection.jsx'
import CoachNotesLogsSection from '@domains/coaching/features/notes-logs/CoachNotesLogsSection.jsx'
import CoachBioPadBanner from '@domains/coaching/components/CoachBioPadBanner.jsx'
import { resolveDossierTab } from './dossier-tabs.js'
import DossierSummaryPane from '../../coach-panel/dossier/DossierSummaryPane.jsx'

export default function DossierSubTabContent({
  selectedTrainee,
  traineesList = [],
  isSelectedPlanUnsaved = false,
  dossierSubTab,
  setDossierSubTab,
  setIsExportModalOpen,
  activeDayIdx,
  setActiveDayIdx,
  handleOpenTemplateModal,
  handleSaveTemplateToBank,
  toast,
  handleSendPlan,
  handleAddWorkoutDay,
  handleDuplicateWorkoutDay,
  handleCopyPlanToTrainees,
  handleRemoveWorkoutDay,
  handleCheckinReviewed,
  handleOpenTraineeDossier,
  handleOpenAddExercise,
  handleUpdateExerciseField,
  handleUpdatePlanField,
  handleRemoveExercise,
  handleLogMeasurement,
  handleLogWeighIn,
  handleSaveComprehensiveGoals,
  handleSendDietPlan,
  handleUpdateNutrition,
  handleAddCoachNote,
  handleDeleteCoachNote,
  gymClasses,
  setSelectedClassForAttendance,
  setIsAttendanceModalOpen,
  setGymClasses,
  selectedPoseAngle,
  setSelectedPoseAngle,
  compareBeforePhotoId,
  setCompareBeforePhotoId,
  compareAfterPhotoId,
  setCompareAfterPhotoId,
  compareSliderPct,
  setCompareSliderPct,
  bodyweightLogs,
  measurementsLogs,
  subscriptionState,
  handleRenewSubscription,
  handleIssueInvoice,
  handleUpdateMedicalNotes,
}) {
  const activeSub = resolveDossierTab(dossierSubTab).id
  const anchorRef = useRef(null)

  useEffect(() => {
    // Inside a sheet the page itself never scrolls, so resetting window would leave the reader
    // stranded at the bottom of the previous section.
    const sheet = anchorRef.current?.closest('.sheet')
    if (sheet) sheet.scrollTop = 0
    else window.scrollTo(0, 0)
  }, [activeSub])

  return (
    <div ref={anchorRef} className="contents">
      {activeSub === 'summary' && (
        <DossierSummaryPane
          selectedTrainee={selectedTrainee}
          bodyweightLogs={bodyweightLogs}
          measurementsLogs={measurementsLogs}
          setDossierSubTab={setDossierSubTab}
        />
      )}

      {activeSub === 'workout_builder' && (
        <WorkoutBuilderSection
          selectedTrainee={selectedTrainee}
          otherTrainees={traineesList.filter(t => t.id !== selectedTrainee?.id)}
          isPlanUnsaved={isSelectedPlanUnsaved}
          activeDayIdx={activeDayIdx}
          setActiveDayIdx={setActiveDayIdx}
          onOpenTemplateModal={handleOpenTemplateModal}
          onSaveTemplate={handleSaveTemplateToBank}
          onSendPlan={handleSendPlan}
          onAddWorkoutDay={handleAddWorkoutDay}
          onDuplicateWorkoutDay={handleDuplicateWorkoutDay}
          onCopyPlanToTrainees={handleCopyPlanToTrainees}
          onRemoveWorkoutDay={handleRemoveWorkoutDay}
          onOpenAddExerciseModal={handleOpenAddExercise}
          onUpdateExerciseField={handleUpdateExerciseField}
          onRemoveExercise={handleRemoveExercise}
          onUpdatePlanField={handleUpdatePlanField}
          onOpenMuscleAnalytics={() => setDossierSubTab('muscle_analytics')}
        />
      )}

      {activeSub === 'body_analysis' && (
        <TraineePhysiologySection
          selectedTrainee={selectedTrainee}
          bodyweightLogs={bodyweightLogs}
          measurementsLogs={measurementsLogs}
          onLogMeasurement={handleLogMeasurement}
          onLogWeighIn={handleLogWeighIn}
        />
      )}

      {activeSub === 'milestone_roadmap' && (
        <TraineeMilestoneRoadmapSection
          selectedTrainee={selectedTrainee}
          onSaveRoadmap={handleSaveComprehensiveGoals}
        />
      )}

      {activeSub === 'muscle_analytics' && (
        <TraineeMuscleAnalyticsSection
          selectedTrainee={selectedTrainee}
          activeDayIdx={activeDayIdx}
        />
      )}

      {activeSub === 'vision_analytics' && (
        <TraineeVisionAnalyticsSection
          selectedTrainee={selectedTrainee}
        />
      )}

      {activeSub === 'nutrition_rx' && (
        <NutritionPrescriptionSection
          selectedTrainee={selectedTrainee}
          onSendPlan={handleSendDietPlan}
          onUpdateNutrition={handleUpdateNutrition}
        />
      )}

      {activeSub === 'feedback_chat' && (
        <CoachFeedbackChatSection
          selectedTrainee={selectedTrainee}
          onAddCoachNote={handleAddCoachNote}
          onDeleteCoachNote={handleDeleteCoachNote}
        />
      )}

      {activeSub === 'gym_membership' && (
        <CoachGymMembershipSection
          selectedTrainee={selectedTrainee}
          gymClasses={gymClasses}
          onOpenClassAttendance={cls => {
            setSelectedClassForAttendance(cls)
            setIsAttendanceModalOpen(true)
          }}
          onClassSessionComplete={clsId => {
            setGymClasses(prev =>
              prev.map(c => {
                if (c.id !== clsId) return c
                const nextDone = (c.completedSessions || 0) + 1
                toast(`جلسه کلاس «${c.title}» برگزار شد (${toPersianDigits(nextDone)} از ${toPersianDigits(c.totalPlannedSessions)}).`)
                return { ...c, completedSessions: nextDone }
              })
            )
          }}
        />
      )}

      {activeSub === 'body_progress' && (
        <ProgressPhotosReviewSection
          selectedTrainee={selectedTrainee}
          selectedPoseAngle={selectedPoseAngle}
          setSelectedPoseAngle={setSelectedPoseAngle}
          compareBeforePhotoId={compareBeforePhotoId}
          setCompareBeforePhotoId={setCompareBeforePhotoId}
          compareAfterPhotoId={compareAfterPhotoId}
          setCompareAfterPhotoId={setCompareAfterPhotoId}
          compareSliderPct={compareSliderPct}
          setCompareSliderPct={setCompareSliderPct}
          onRequestNewPhotos={() => toast(`درخواست آپلود عکس فیگور برای ${selectedTrainee.name} ارسال شد.`)}
          onOpenPhotoDetail={item => toast(`بررسی مرحله ${item.jalaliDate} با وزن ${item.weightKg}kg`)}
          bodyweightLogs={bodyweightLogs}
          measurementsLogs={measurementsLogs}
          onLogWeighIn={handleLogWeighIn}
          onLogMeasurement={handleLogMeasurement}
        />
      )}

      {activeSub === 'weekly_checkins' && (
        <TraineeCheckinsSection
          selectedTrainee={selectedTrainee}
          pendingCheckinTrainees={traineesList.filter(t => t.hasPendingCheckin)}
          onSelectNextPendingTrainee={nextId => handleOpenTraineeDossier?.(nextId, 'weekly_checkins')}
          onCheckinReviewed={handleCheckinReviewed}
          toast={toast}
          onOpenWorkoutBuilder={() => setDossierSubTab('workout_builder')}
          onOpenNutritionRx={() => setDossierSubTab('nutrition_rx')}
        />
      )}

      {activeSub === 'health_recovery' && <CoachBioPadBanner selectedTrainee={selectedTrainee} />}

      {activeSub === 'billing_hub' && (
        <TuitionBillingSection
          selectedTrainee={selectedTrainee}
          subscription={subscriptionState}
          onOpenReminderModal={() => toast(`یادآور تمدید شهریه برای ${selectedTrainee.phone} ارسال شد.`)}
          onOpenReceipt={rcp => toast(`مشاهده رسید ${rcp.receiptId} به مبلغ ${rcp.amountToman.toLocaleString('fa-IR')} تومان`)}
          onRenewSubscription={handleRenewSubscription}
          onIssueInvoice={handleIssueInvoice}
        />
      )}

      {activeSub === 'notes_logs' && (
        <CoachNotesLogsSection
          selectedTrainee={selectedTrainee}
          onAddCoachNote={handleAddCoachNote}
          onExportPdf={() => setIsExportModalOpen(true)}
          onUpdateMedicalNotes={handleUpdateMedicalNotes}
        />
      )}
    </div>
  )
}