import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'
import { getDayRegimen } from '@domains/nutrition/lib/diet/diet-service.js'
import DietDayEditorSheet from '@domains/today/features/diet-regimen/DietDayEditorSheet.jsx'
import DietUgcShareModal from '@domains/today/features/diet-regimen/DietUgcShareModal.jsx'

export default function DietPlanSyncAndEditors({
  editingDayIdx,
  setEditingDayIdx,
  isSyncing,
  handlePullFromBackend,
  setIsExportModalOpen,
  plan,
  activeDayRegimen,
  handleSaveDay,
  handleDuplicateToDay,
  todayRegimenData,
  showUgcShareModal,
  setShowUgcShareModal,
  toast,
}) {
  return (
    <>
      {editingDayIdx === null && (
        <div className="mb-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handlePullFromBackend}
            disabled={isSyncing}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-2.5 text-xs font-extrabold text-emerald-700 transition-colors hover:bg-emerald-500/15 disabled:cursor-not-allowed disabled:opacity-50 dark:text-emerald-300"
          >
            <Icon name="refresh" className={isSyncing ? 'animate-spin shrink-0' : 'shrink-0'} size={14} />
            <span className="truncate">{t("Refresh")}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            disabled={!plan}
            className="flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-1)] px-2.5 text-xs font-extrabold text-[var(--label)] transition-colors hover:border-emerald-500/30 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:text-emerald-300"
          >
            <Icon name="share" className="shrink-0" size={14} />
            <span className="truncate">{t("Export PDF")}</span>
          </button>
        </div>
      )}

      {editingDayIdx !== null && activeDayRegimen && (
        <DietDayEditorSheet
          isOpen={true}
          onClose={() => setEditingDayIdx(null)}
          dayIndex={editingDayIdx}
          dayData={getDayRegimen(plan, editingDayIdx)}
          onSaveDay={handleSaveDay}
          onDuplicateToDay={handleDuplicateToDay}
        />
      )}

      {todayRegimenData && (
        <DietUgcShareModal
          isOpen={showUgcShareModal}
          onClose={() => setShowUgcShareModal(false)}
          todayRegimenData={todayRegimenData}
          onCopySuccess={msg => toast(msg)}
        />
      )}
    </>
  )
}
