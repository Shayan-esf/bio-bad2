import HealthConnectModalSheet from '@domains/health/components/HealthConnectModalSheet.jsx'
import HealthSyncHistoryModalSheet from '@domains/health/components/HealthSyncHistoryModalSheet.jsx'
import HealthTrackerGuideModal from '@domains/health/components/HealthTrackerGuideModal.jsx'
import HealthConnectWebNoticeModal from '@domains/health/components/HealthConnectWebNoticeModal.jsx'

export default function HealthViewModals({
  showSettingsSheet, setShowSettingsSheet, setRefreshCount,
  showHistorySheet, setShowHistorySheet, handleManualSync, syncing, readHistory,
  showGuideModal, setShowGuideModal, showWebHealthNotice, setShowWebHealthNotice,
  S, update, toast, isFa,
}) {
  return (
    <>
      {/* 5. Health Connect Detailed Configuration Sheet */}
      {showSettingsSheet && (
        <HealthConnectModalSheet
          S={S}
          update={update}
          toast={toast}
          close={() => {
            setShowSettingsSheet(false)
            setRefreshCount(count => count + 1)
          }}
          isFa={isFa}
        />
      )}

      {/* 6. Health Connect Sync History Modal Sheet */}
      {showHistorySheet && (
        <HealthSyncHistoryModalSheet
          close={() => setShowHistorySheet(false)}
          onManualSync={handleManualSync}
          syncing={syncing}
          isFa={isFa}
          lastSyncAt={readHistory[0]?.timestamp}
          history={readHistory}
        />
      )}

      {/* 8. Health Tracker Connection Guide Modal */}
      <HealthTrackerGuideModal
        isOpen={showGuideModal}
        onClose={() => setShowGuideModal(false)}
        onOpenSettings={() => setShowSettingsSheet(true)}
        isFa={isFa}
      />
      <HealthConnectWebNoticeModal
        isOpen={showWebHealthNotice}
        onClose={() => setShowWebHealthNotice(false)}
        isFa={isFa}
      />
    </>
  )
}
