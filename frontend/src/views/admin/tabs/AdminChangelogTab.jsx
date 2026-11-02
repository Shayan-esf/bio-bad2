import ChangelogModal from '@shared/ui/ChangelogModal.jsx'
import { useUI } from '@store/ui/useUI.js'
import ChangelogKpis from './changelog/ChangelogKpis.jsx'
import ChangelogToolbar from './changelog/ChangelogToolbar.jsx'
import ChangelogList from './changelog/ChangelogList.jsx'
import ChangelogEditorModal from './changelog/ChangelogEditorModal.jsx'
import { useChangelogDirectory } from './changelog/useChangelogDirectory.js'
import { useChangelogDraft } from './changelog/useChangelogDraft.js'

export default function AdminChangelogTab() {
  const toast = useUI(s => s.toast)

  const {
    loading, search, setSearch,
    filtered, handleDelete, handleToggleActive,
    changelogs, loadChangelogs,
    totalReleases, activeRelease, totalAddedFeatures, totalComingFeatures,
  } = useChangelogDirectory({ toast })

  const {
    editingId, submitting, isEditorOpen, setIsEditorOpen,
    version, setVersion, title, setTitle, summary, setSummary,
    releaseDate, setReleaseDate, badgeText, setBadgeText,
    active, setActive, forcePopup, setForcePopup,
    addedItems, comingSoonItems,
    handleAddAddedRow, handleRemoveAddedRow, handleUpdateAddedRow,
    handleAddComingRow, handleRemoveComingRow, handleUpdateComingRow,
    openNewForm, openEditForm, handleOpenLivePreview, handleSave, handleTestClientPopup,
    previewData, isPreviewOpen, setIsPreviewOpen,
  } = useChangelogDraft({ toast, changelogs, loadChangelogs })

  return (
    <div className="space-y-6 direction-rtl" dir="rtl">
      {/* 1. Header KPI Stats */}
      <ChangelogKpis
        totalReleases={totalReleases}
        activeRelease={activeRelease}
        totalAddedFeatures={totalAddedFeatures}
        totalComingFeatures={totalComingFeatures}
      />

      {/* 2. Action Toolbar */}
      <ChangelogToolbar
        search={search}
        setSearch={setSearch}
        onTestPopup={handleTestClientPopup}
        onNew={openNewForm}
      />

      {/* 3. Changelogs List / Cards */}
      <ChangelogList
        loading={loading}
        filtered={filtered}
        handleOpenLivePreview={handleOpenLivePreview}
        handleToggleActive={handleToggleActive}
        openEditForm={openEditForm}
        handleDelete={handleDelete}
      />

      {/* 4. Full Create / Edit Modal */}
      {isEditorOpen && (
        <ChangelogEditorModal
          editingId={editingId}
          version={version}
          setVersion={setVersion}
          releaseDate={releaseDate}
          setReleaseDate={setReleaseDate}
          badgeText={badgeText}
          setBadgeText={setBadgeText}
          title={title}
          setTitle={setTitle}
          summary={summary}
          setSummary={setSummary}
          active={active}
          setActive={setActive}
          forcePopup={forcePopup}
          setForcePopup={setForcePopup}
          addedItems={addedItems}
          handleAddAddedRow={handleAddAddedRow}
          handleRemoveAddedRow={handleRemoveAddedRow}
          handleUpdateAddedRow={handleUpdateAddedRow}
          comingSoonItems={comingSoonItems}
          handleAddComingRow={handleAddComingRow}
          handleRemoveComingRow={handleRemoveComingRow}
          handleUpdateComingRow={handleUpdateComingRow}
          submitting={submitting}
          setIsEditorOpen={setIsEditorOpen}
          handleOpenLivePreview={handleOpenLivePreview}
          handleSave={handleSave}
        />
      )}

      {/* 5. Live Simulator Preview Modal */}
      {isPreviewOpen && previewData && (
        <ChangelogModal
          changelog={previewData}
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
        />
      )}
    </div>
  )
}
