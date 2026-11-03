import WomensShareModal from './WomensShareModal.jsx'
import CycleModulesConfigModal from './CycleModulesConfigModal.jsx'
import SymptomLogFlowModal from './SymptomLogFlowModal.jsx'
import CycleAskHelpModal from './CycleAskHelpModal.jsx'
import CycleTestPanelModal from './CycleTestPanelModal.jsx'
import CyclePreviewDialog from './CyclePreviewDialog.jsx'

/**
 * WomensModals
 * Centralized container for modals and sheets in WomensHealthDetailView.
 */
export default function WomensModals({ state }) {
  const {
    isFa,
    selectedDay,
    setSelectedDay,
    cycleLength,
    periodLength,
    mode,
    setMode,
    pregnancyWeek,
    dueDate,
    modulesConfig,
    selectedPhase,
    showShareModal,
    setShowShareModal,
    showModulesModal,
    setShowModulesModal,
    showSymptomModal,
    setShowSymptomModal,
    showAskHelpModal,
    setShowAskHelpModal,
    showTestModal,
    setShowTestModal,
    showPreviewNotice,
    setShowPreviewNotice,
    editingLog,
    setEditingLog,
    handleSaveModules,
    handleSaveSymptomLog,
    toast
  } = state

  return (
    <>
      <WomensShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        day={selectedDay}
        cycleLength={cycleLength}
        phase={selectedPhase}
      />

      <CycleModulesConfigModal
        isOpen={showModulesModal}
        modulesConfig={modulesConfig}
        cycleLength={cycleLength}
        periodLength={periodLength}
        mode={mode}
        pregnancyWeek={pregnancyWeek}
        dueDate={dueDate}
        onSave={handleSaveModules}
        onClose={() => setShowModulesModal(false)}
      />

      <SymptomLogFlowModal
        isOpen={showSymptomModal}
        day={selectedDay}
        existingLog={editingLog}
        onSave={handleSaveSymptomLog}
        onClose={() => {
          setShowSymptomModal(false)
          setEditingLog(null)
        }}
      />

      <CycleAskHelpModal
        isOpen={showAskHelpModal}
        onClose={() => setShowAskHelpModal(false)}
        onSend={(to, msg) => {
          toast(isFa ? `درخواست کمک برای ${to} ارسال شد: ${msg}` : `Support request sent to ${to}.`)
        }}
      />

      <CycleTestPanelModal
        isOpen={showTestModal}
        currentDay={selectedDay}
        cycleLength={cycleLength}
        currentPhase={selectedPhase?.id || 'ovulation'}
        currentMode={mode}
        onSelectDay={setSelectedDay}
        onSelectMode={setMode}
        onClose={() => setShowTestModal(false)}
      />

      <CyclePreviewDialog
        isOpen={showPreviewNotice}
        onClose={() => setShowPreviewNotice(false)}
      />
    </>
  )
}
