export { default as CoachKpiRibbon } from './components/CoachKpiRibbon.jsx'
export { default as SheetShell } from './components/ui/SheetShell.jsx'
export { default as CoachBioPadBanner } from './components/CoachBioPadBanner.jsx'
export { default as CoachSessionQuotaBanner } from './components/CoachSessionQuotaBanner.jsx'
export { default as GymClassesSection } from './features/gym-classes/GymClassesSection.jsx'
export { default as TraineesDirectorySection } from './features/trainees-directory/TraineesDirectorySection.jsx'
export { default as WorkoutBuilderSection } from './features/workout-builder/WorkoutBuilderSection.jsx'
export { default as NutritionPrescriptionSection } from './features/nutrition-prescriptions/NutritionPrescriptionSection.jsx'
export { default as ProgressPhotosReviewSection } from './features/progress-photos-review/ProgressPhotosReviewSection.jsx'
export { default as TuitionBillingSection } from './features/tuition-billing/TuitionBillingSection.jsx'
export { default as CoachNotesLogsSection } from './features/notes-logs/CoachNotesLogsSection.jsx'

// cross-domain surface
export { default as CoachRequestModal } from './components/CoachRequestModal.jsx'
export { default as CoachChallengeCreatorModal } from './features/challenges/CoachChallengeCreatorModal.jsx'
export { default as CoachChallengeProgramEditor } from './features/challenges/CoachChallengeProgramEditor.jsx'
export { default as DedicatedCoachSheet } from './components/DedicatedCoachSheet.jsx'
export { DEFAULT_COACHES } from './components/CoachBrowsePanel.jsx'
export {
  CoachCaseStudiesCarousel,
  CoachCaseStudiesModal,
  CoachBioPadAdvantages,
  CoachSocialShowcase,
  CoachHonorsShowcase,
  CoachAboutStructuredShowcase,
  CoachTuitionMatrix,
  CoachCareerTimeline,
  CoachScheduleSection,
  CoachScheduleGrid,
  CoachScheduleFullscreenModal,
  CoachWeeklyScheduleSheet,
  getCoachSocialsList,
} from './features/profile/CoachProfileSections.jsx'
export { normalizeCareerTimeline } from './lib/coach-career.js'
export {
  COACH_FEATURES,
  COACH_FEATURE_IDS,
  ALWAYS_ALLOWED_PAGES,
  GYM_PAGE_ID,
  coachHasFeature,
  isCoachPageAllowed,
  filterNavGroupsForCoach
} from './lib/coach-access.js'
export {
  DEFAULT_COACH_PACKAGE_CONFIG,
  resolveCoachPackageConfig,
  getFreeTraineeCap,
  isTraineeCapReached,
  isPackageFeatureAllowed,
  isCoachPro,
  getCoachTier,
} from './lib/coach-packages.js'
export { default as DietQualityRadarCard } from './features/nutrition-prescriptions/components/DietQualityRadarCard.jsx'
export { default as FoodSubstitutesModal } from './features/nutrition-prescriptions/components/FoodSubstitutesModal.jsx'
export { default as AutoBalanceMealModal } from './features/nutrition-prescriptions/components/AutoBalanceMealModal.jsx'
export { default as TraineeNutritionMonitoringCenter } from './features/nutrition-prescriptions/components/TraineeNutritionMonitoringCenter.jsx'
export { default as CoachCustomRecipeModal } from './features/nutrition-prescriptions/components/CoachCustomRecipeModal.jsx'
export { default as CoachRecipePickerModal } from './features/nutrition-prescriptions/components/CoachRecipePickerModal.jsx'
export { default as CoachApplicationModal } from './components/CoachApplicationModal.jsx'
export { default as CoachJoinBannerCta } from './components/CoachJoinBannerCta.jsx'
export { default as AddClassSheet } from './features/gym-classes/components/AddClassSheet.jsx'
export { default as ClassDetailsSheet } from './features/gym-classes/components/ClassDetailsSheet.jsx'
export { default as AttendanceSheet } from './features/gym-classes/components/AttendanceSheet.jsx'
export { default as CoachProfileSettingsModal } from './features/profile/CoachProfileSettingsModal.jsx'
export { default as CoachCareerTimelineTab } from './features/profile/components/CoachCareerTimelineTab.jsx'
export { default as CoachProgramBankSection } from './features/program-bank/CoachProgramBankSection.jsx'
export { default as CoachCustomExercisesTab } from './features/program-bank/components/CoachCustomExercisesTab.jsx'
export { default as CreateCustomExerciseModal } from './features/program-bank/components/CreateCustomExerciseModal.jsx'
