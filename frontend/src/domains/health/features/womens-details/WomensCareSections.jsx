import CycleCareCompanionCard from './CycleCareCompanionCard.jsx'
import CycleRedFlagsCard from './CycleRedFlagsCard.jsx'
import CycleLogCard from './CycleLogCard.jsx'
import CycleSharingCard from './CycleSharingCard.jsx'

/**
 * WomensCareSections
 * Renders care companion, daily relief actions, medical red flags, log history, and privacy sharing.
 */
export default function WomensCareSections({
  modulesConfig = {},
  day = 14,
  cycleLength = 28,
  logs = [],
  companions,
  friends,
  activeLoad = 'normal',
  onSelectLoad = () => {},
  onOpenLogFlow = () => {},
  onDeleteLog = () => {},
  onInvite = () => {},
  onNudge = () => {},
  onOpenAskHelp = () => {}
}) {
  return (
    <>
      {/* 1. Care Companion & Relief Actions */}
      {modulesConfig.womens_care && (
        <CycleCareCompanionCard
          day={day}
          cycleLength={cycleLength}
          activeLoad={activeLoad}
          onSelectLoad={onSelectLoad}
          onNudgeCompanion={(msg) => onNudge('همراه', msg)}
          onOpenAskHelp={onOpenAskHelp}
        />
      )}

      {/* 2. Medical Red Flags Checklist */}
      {modulesConfig.womens_red_flags && (
        <CycleRedFlagsCard />
      )}

      {/* 3. Self-report History Logs */}
      {modulesConfig.womens_log_history && (
        <CycleLogCard
          logs={logs}
          day={day}
          onOpenLogFlow={onOpenLogFlow}
          onDeleteLog={onDeleteLog}
        />
      )}

      {/* 4. Privacy-Scoped Cycle Sharing */}
      {modulesConfig.womens_sharing && (
        <CycleSharingCard
          companions={companions}
          friends={friends}
          onInvite={onInvite}
          onNudgeFriend={onNudge}
        />
      )}
    </>
  )
}
