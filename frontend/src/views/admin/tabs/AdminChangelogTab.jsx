import { CHANGELOG_SEEN_KEY } from '@shared/ui/ChangelogModal.jsx'
import { useUI } from '@store/ui/useUI.js'
import ChangelogKpis from './changelog/ChangelogKpis.jsx'
import ChangelogToolbar from './changelog/ChangelogToolbar.jsx'
import ChangelogList from './changelog/ChangelogList.jsx'
import { openChangelogEditor, openChangelogPreview } from './changelog/ChangelogEditorSheet.jsx'
import { useChangelogDirectory } from './changelog/useChangelogDirectory.js'

export default function AdminChangelogTab() {
  const toast = useUI(s => s.toast)

  const {
    loading, search, setSearch,
    filtered, handleDelete, handleToggleActive,
    changelogs, loadChangelogs,
    totalReleases, activeRelease, totalAddedFeatures, totalComingFeatures,
  } = useChangelogDirectory({ toast })

  const handleTestClientPopup = () => {
    try {
      localStorage.removeItem(CHANGELOG_SEEN_KEY)
      toast('حافظه بازدید کاربر ریست شد. مودال برای خود شما دوباره باز می‌شود.')
      openChangelogPreview(changelogs.find(c => c.active !== false) || changelogs[0])
    } catch {}
  }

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
        onNew={() => openChangelogEditor({ loadChangelogs })}
      />

      {/* 3. Changelogs List / Cards */}
      <ChangelogList
        loading={loading}
        filtered={filtered}
        handleOpenLivePreview={openChangelogPreview}
        handleToggleActive={handleToggleActive}
        openEditForm={item => openChangelogEditor({ item, loadChangelogs })}
        handleDelete={handleDelete}
      />
    </div>
  )
}
