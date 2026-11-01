import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

import CoachSessionQuotaBanner from '@domains/coaching/components/CoachSessionQuotaBanner.jsx'
import CoachBioPadBanner from '@domains/coaching/components/CoachBioPadBanner.jsx'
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

const DOSSIER_TABS = [
  { id: 'workout_builder', label: 'برنامه تمرینی', fullLabel: 'طراحی برنامه تمرینی', icon: 'dumbbell' },
  { id: 'body_analysis', label: 'آنالیز فیزیولوژی', fullLabel: 'آنالیز جامع فیزیولوژی و بادی‌کامپوزیشن', icon: 'scale' },
  { id: 'milestone_roadmap', label: 'نقشه راه هدف', fullLabel: 'نقشه راه و مایل‌استون‌های شاگرد', icon: 'flag' },
  { id: 'muscle_analytics', label: 'آنالیز عضلانی', fullLabel: 'آنالیز و ریپورت عضلانی', icon: 'activity' },
  { id: 'vision_analytics', label: 'بینایی و تکنیک', fullLabel: 'آنالیز بیومکانیک و خطاهای تکنیکی دوربین', icon: 'camera' },
  { id: 'nutrition_rx', label: 'رژیم و مکمل', fullLabel: 'رژیم و مکمل‌ها', icon: 'apple' },
  { id: 'feedback_chat', label: 'یادداشت شاگرد', fullLabel: 'یادداشت‌ها و توصیه‌های مربی به شاگرد', icon: 'chat' },
  { id: 'gym_membership', label: 'کارت باشگاه', fullLabel: 'کارت باشگاه و کلاس‌ها', icon: 'trophy' },
  { id: 'body_progress', label: 'عکس پیشرفت', fullLabel: 'عکس‌های پیشرفت بدنی', icon: 'camera' },
  { id: 'weekly_checkins', label: 'چک‌این هفتگی', fullLabel: 'ارزیابی هفتگی هوشمند (Weekly Check-in)', icon: 'clipboard' },
  { id: 'billing_hub', label: 'شهریه و مالی', fullLabel: 'شهریه و وضعیت مالی', icon: 'creditCard' },
  { id: 'notes_logs', label: 'پرونده پزشکی', fullLabel: 'پرونده پزشکی و یادداشت‌ها', icon: 'fileText' },
]

export default function CoachTraineeDossierView({
  selectedTrainee,
  selectedTraineeId,
  setSelectedTraineeId,
  traineesList,
  dossierSubTab,
  setDossierSubTab,
  setIsExportModalOpen,
  handlePunchTraineeSession,
  toast,
  activeDayIdx,
  setActiveDayIdx,
  handleOpenTemplateModal,
  handleSendPlan,
  handleAddWorkoutDay,
  handleRemoveWorkoutDay,
  handleOpenAddExercise,
  handleUpdateExerciseField,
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
  return (
    <div className="space-y-3.5 sm:space-y-4">
      {/* Dossier Header and Trainee Picker */}
      <div className="p-3 sm:p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white text-xs font-black flex items-center justify-center shrink-0 shadow-2xs">
            {selectedTrainee?.initials || 'ش'}
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 flex-1 sm:flex-initial min-w-0">
            <span className="text-[11px] sm:text-xs font-bold text-[var(--label-3)] shrink-0">شاگرد فعال:</span>
            <div className="relative flex-1 sm:flex-initial min-w-0">
              <select
                value={selectedTraineeId}
                onChange={e => setSelectedTraineeId(e.target.value)}
                className="w-full sm:w-auto appearance-none ps-2.5 pe-7 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] sm:text-xs font-black text-[var(--label)] cursor-pointer focus:outline-none focus:border-amber-500 transition-colors truncate"
              >
                {traineesList.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.membershipTier === 'private' ? 'VIP' : 'نیمه‌خصوصی'})
                  </option>
                ))}
              </select>
              <Icon name="chevronDown" size={13} className="absolute end-2 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--label-3)]" />
            </div>
          </div>
          <span className={`shrink-0 text-[9.5px] sm:text-[10px] font-black px-2 py-0.5 rounded-full border ${selectedTrainee?.membershipTier === 'private' ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' : 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30'}`}>
            {selectedTrainee?.membershipTier === 'private' ? 'خصوصی VIP' : 'نیمه‌خصوصی'}
          </span>
        </div>

        <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end pt-1.5 sm:pt-0 border-t sm:border-t-0 border-[var(--sep)]">
          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/25 hover:bg-orange-500/20 cursor-pointer transition-colors"
            title="خروجی رسمی و PDF"
          >
            <Icon name="file" size={13} />
            <span>خروجی PDF</span>
          </button>

          <button
            type="button"
            onClick={() => handlePunchTraineeSession(selectedTrainee.id)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-black bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer transition-colors"
            title="پانچ حضور جلسه امروز"
          >
            <Icon name="check" size={13} />
            <span>پانچ حضور<span className="hidden sm:inline"> جلسه امروز</span></span>
          </button>
        </div>
      </div>

      {/* Session Quota Banner */}
      <CoachSessionQuotaBanner
        selectedTrainee={selectedTrainee}
        onPunchSession={() => handlePunchTraineeSession(selectedTrainee.id)}
        onRenewPackage={() => toast(`فرم تمدید پکیج برای «${selectedTrainee.name}» باز شد.`)}
      />

      {/* BioPad Telemetry Banner */}
      <CoachBioPadBanner
        selectedTrainee={selectedTrainee}
        onTriggerDeload={() => toast(`هفته دی‌لود با کاهش ۵۰ درصدی حجم برای «${selectedTrainee.name}» تجویز شد.`)}
      />

      {/* Dossier Sub-tabs (Elevated Segmented Bar) */}
      <div className="p-2 sm:p-2.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-sm space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] sm:text-xs font-bold text-[var(--label-3)]">
            بخش‌های پرونده ورزشی شاگرد (برای جابجایی افقی بکشید):
          </span>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold overflow-x-auto scrollbar-none snap-x">
          {DOSSIER_TABS.map(tab => {
            const isActive = dossierSubTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDossierSubTab(tab.id)}
                className={`shrink-0 snap-start py-2 px-3 sm:px-3.5 rounded-lg sm:rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center justify-center gap-1.5 text-xs ${
                  isActive
                    ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs font-black border border-[var(--sep)] ring-2 ring-amber-500/30'
                    : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface)]/50'
                }`}
                title={tab.fullLabel}
              >
                <Icon name={tab.icon} size={14} className={isActive ? 'text-amber-500' : 'text-[var(--label-3)]'} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Sub-tab Content Feature Switcher */}
      {dossierSubTab === 'workout_builder' && (
        <WorkoutBuilderSection
          selectedTrainee={selectedTrainee}
          activeDayIdx={activeDayIdx}
          setActiveDayIdx={setActiveDayIdx}
          onOpenTemplateModal={handleOpenTemplateModal}
          onSaveTemplate={() => toast('برنامه جاری به عنوان الگوی آماده مربی ذخیره شد.')}
          onSendPlan={handleSendPlan}
          onAddWorkoutDay={handleAddWorkoutDay}
          onRemoveWorkoutDay={handleRemoveWorkoutDay}
          onOpenAddExerciseModal={handleOpenAddExercise}
          onUpdateExerciseField={handleUpdateExerciseField}
          onRemoveExercise={handleRemoveExercise}
        />
      )}

      {dossierSubTab === 'body_analysis' && (
        <TraineePhysiologySection
          selectedTrainee={selectedTrainee}
          onLogMeasurement={handleLogMeasurement}
          onLogWeighIn={handleLogWeighIn}
        />
      )}

      {dossierSubTab === 'milestone_roadmap' && (
        <TraineeMilestoneRoadmapSection
          selectedTrainee={selectedTrainee}
          onSaveRoadmap={handleSaveComprehensiveGoals}
        />
      )}

      {dossierSubTab === 'muscle_analytics' && (
        <TraineeMuscleAnalyticsSection
          selectedTrainee={selectedTrainee}
          activeDayIdx={activeDayIdx}
        />
      )}

      {dossierSubTab === 'vision_analytics' && (
        <TraineeVisionAnalyticsSection
          selectedTrainee={selectedTrainee}
        />
      )}

      {dossierSubTab === 'nutrition_rx' && (
        <NutritionPrescriptionSection
          selectedTrainee={selectedTrainee}
          onSendPlan={handleSendDietPlan}
          onUpdateNutrition={handleUpdateNutrition}
          onAddSupplementClick={() => toast('افزودن مکمل به پروتکل تجویز شاگرد.')}
        />
      )}

      {dossierSubTab === 'feedback_chat' && (
        <CoachFeedbackChatSection
          selectedTrainee={selectedTrainee}
          onAddCoachNote={handleAddCoachNote}
          onDeleteCoachNote={handleDeleteCoachNote}
        />
      )}

      {dossierSubTab === 'gym_membership' && (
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

      {dossierSubTab === 'body_progress' && (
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

      {dossierSubTab === 'weekly_checkins' && (
        <TraineeCheckinsSection
          selectedTrainee={selectedTrainee}
          onOpenWorkoutBuilder={() => setDossierSubTab('workout_builder')}
          onOpenNutritionRx={() => setDossierSubTab('nutrition_rx')}
        />
      )}

      {dossierSubTab === 'billing_hub' && (
        <TuitionBillingSection
          selectedTrainee={selectedTrainee}
          subscription={subscriptionState}
          onOpenReminderModal={() => toast(`یادآور تمدید شهریه برای ${selectedTrainee.phone} ارسال شد.`)}
          onOpenReceipt={rcp => toast(`مشاهده رسید ${rcp.receiptId} به مبلغ ${rcp.amountToman.toLocaleString('fa-IR')} تومان`)}
          onRenewSubscription={handleRenewSubscription}
          onIssueInvoice={handleIssueInvoice}
        />
      )}

      {dossierSubTab === 'notes_logs' && (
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
