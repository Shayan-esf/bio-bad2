import CycleCareCompanionCard from './CycleCareCompanionCard.jsx'
import CycleRedFlagsCard from './CycleRedFlagsCard.jsx'
import CycleLogCard from './CycleLogCard.jsx'
import CycleSharingCard from './CycleSharingCard.jsx'

/**
 * WomensCareSections
 * Renders care companion (which includes collapsible red flags per Delband),
 * self-report log history, and privacy-scoped cycle sharing.
 */
export default function WomensCareSections({
  modulesConfig = {},
  day = 14,
  cycleLength = 28,
  logs = [],
  companions,
  friends,
  activeLoad = null,
  doneRelief = [],
  onSelectLoad = () => {},
  onToggleRelief,
  onOpenLogFlow = () => {},
  onDeleteLog = () => {},
  onScopeChanged,
  onRemoveCompanion,
  onInvite = () => {},
  onNudge = () => {},
  onOpenAskHelp = () => {}
}) {
  return (
    <>
      {/* 1. Care Companion, Relief Actions & Embedded Clinical Red Flags */}
      {modulesConfig.womens_care && (
        <CycleCareCompanionCard
          day={day}
          cycleLength={cycleLength}
          activeLoad={activeLoad}
          doneRelief={doneRelief}
          companions={companions}
          onSelectLoad={onSelectLoad}
          onToggleRelief={onToggleRelief}
          onOpenAskHelp={onOpenAskHelp}
        />
      )}

      {/* Fallback standalone Red Flags only if Care Companion is toggled off */}
      {!modulesConfig.womens_care && modulesConfig.womens_red_flags && (
        <CycleRedFlagsCard />
      )}

      {/* 2. Self-report History Logs */}
      {modulesConfig.womens_log_history && (
        <CycleLogCard
          logs={logs}
          day={day}
          cycleLength={cycleLength}
          onOpenLogFlow={onOpenLogFlow}
          onDeleteLog={onDeleteLog}
        />
      )}

      {/* 3. Privacy-Scoped Cycle Sharing */}
      {modulesConfig.womens_sharing && (
        <CycleSharingCard
          companions={companions}
          friends={friends}
          onScopeChanged={onScopeChanged}
          onRemoveCompanion={onRemoveCompanion}
          onInvite={onInvite}
          onNudgeFriend={onNudge}
        />
      )}
    </>
  )
}
