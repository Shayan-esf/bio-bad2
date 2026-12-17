import CycleModeSelectorCard from './CycleModeSelectorCard.jsx'
import CycleDialRingCard from './CycleDialRingCard.jsx'
import CycleCalendarCard from './CycleCalendarCard.jsx'
import CycleSymptomQuickLogCard from './CycleSymptomQuickLogCard.jsx'
import CyclePhaseDetailCard from './CyclePhaseDetailCard.jsx'
import CycleCareCompanionCard from './CycleCareCompanionCard.jsx'
import CycleSharingCard from './CycleSharingCard.jsx'
import CycleFertileWindowCard from './CycleFertileWindowCard.jsx'
import ConceptionPlanCard from './ConceptionPlanCard.jsx'
import ProtectionStatusCard from './ProtectionStatusCard.jsx'
import CycleSupplementsCard from './CycleSupplementsCard.jsx'
import CyclePredictionsCard from './CyclePredictionsCard.jsx'
import CycleTrainingLoadCard from './CycleTrainingLoadCard.jsx'
import PregnancyTrackerCard from './PregnancyTrackerCard.jsx'
import { useWomensHealthState } from './useWomensHealthState.js'

/**
 * CycleModulePreview
 * 1:1 port of Delband's `lib/features/womens/widgets/cycle_module_preview.dart`
 * (without any AI assistant triggers). Renders the live interactive card behind
 * any women's health addon id, wired to the shared women's state.
 */
export default function CycleModulePreview({ addonId }) {
  const state = useWomensHealthState()

  switch (addonId) {
    case 'womens_health':
    case 'health_menstrual_cycle':
      return <CycleModeSelectorCard mode={state.mode} onModeChange={state.setMode} />

    case 'womens_ring':
      return (
        <CycleDialRingCard
          today={state.today}
          selectedDay={state.selectedDay}
          cycleLength={state.cycleLength}
          periodLength={state.periodLength}
          loggedDays={state.logs.map((l) => l.day)}
          onSelectDay={state.setSelectedDay}
          onStartPeriod={state.handleStartPeriodToday}
        />
      )

    case 'womens_calendar':
      return (
        <CycleCalendarCard
          day={state.today}
          selectedDay={state.selectedDay}
          cycleLength={state.cycleLength}
          loggedDays={state.logs.map((l) => l.day)}
          onSelectDay={state.setSelectedDay}
        />
      )

    case 'womens_quick_log':
      return (
        <CycleSymptomQuickLogCard
          phase={state.selectedPhase}
          selectedSymptoms={state.selectedSymptoms}
          onToggleSymptom={state.handleToggleSymptom}
          onOpenFullLog={() => state.handleOpenEditLog(null)}
        />
      )

    case 'womens_phase':
      return (
        <CyclePhaseDetailCard
          day={state.selectedDay}
          cycleLength={state.cycleLength}
          isToday={true}
        />
      )

    case 'womens_care':
      return (
        <CycleCareCompanionCard
          day={state.selectedDay}
          cycleLength={state.cycleLength}
          activeLoad={state.activeLoad}
          onSelectLoad={state.setActiveLoad}
          onOpenAskHelp={() => state.setShowAskHelpModal(true)}
        />
      )

    case 'womens_sharing':
      return (
        <CycleSharingCard
          companions={state.companions}
          friends={state.friends}
          onInvite={state.handleInviteCompanion}
          onNudgeFriend={state.handleNudgeFriend}
        />
      )

    case 'womens_fertility':
      return (
        <CycleFertileWindowCard
          day={state.selectedDay}
          cycleLength={state.cycleLength}
          mode={state.mode}
        />
      )

    case 'womens_conception':
      return (
        <ConceptionPlanCard
          day={state.selectedDay}
          cycleLength={state.cycleLength}
          cyclesTrying={4}
          attemptDays={state.conceptionAttempts}
          onToggleAttempt={state.handleToggleAttempt}
        />
      )

    case 'womens_protection':
      return (
        <ProtectionStatusCard
          day={state.selectedDay}
          cycleLength={state.cycleLength}
          selectedMethod={state.protectionMethod}
          missedMornings={3}
          onSelectMethod={state.setProtectionMethod}
        />
      )

    case 'womens_supplements':
      return (
        <CycleSupplementsCard
          day={state.selectedDay}
          cycleLength={state.cycleLength}
          mode={state.mode}
          takenSupplements={state.takenSupplements}
          onToggleSupplement={state.handleToggleSupplement}
        />
      )

    case 'womens_predictions':
      return <CyclePredictionsCard day={state.selectedDay} />

    case 'cycle_adaptation':
      return <CycleTrainingLoadCard day={state.selectedDay} cycleLength={state.cycleLength} />

    case 'pregnancy_mode':
      return <PregnancyTrackerCard week={state.pregnancyWeek} day={state.pregnancyDay} />

    default:
      return null
  }
}
