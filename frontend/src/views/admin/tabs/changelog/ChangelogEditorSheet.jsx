import React from 'react'
import { useUI } from '@store/ui/useUI.js'
import ChangelogModal from '@shared/ui/ChangelogModal.jsx'
import ChangelogEditorModal from './ChangelogEditorModal.jsx'
import { useChangelogDraft } from './useChangelogDraft.js'

// The live preview paints its own full-screen layer, so it opens as its own unframed sheet —
// nested inside the editor sheet that layer would be trapped by the sheet box.
export function openChangelogPreview(changelog) {
  if (!changelog) return
  useUI.getState().openSheet(
    close => <ChangelogModal changelog={changelog} isOpen onClose={close} />,
    { kind: 'viewer' }
  )
}

function ChangelogEditorSheet({ seedItem, loadChangelogs, close }) {
  const toast = useUI(s => s.toast)
  const vm = useChangelogDraft({ toast, loadChangelogs, seedItem, onSaved: close })
  return (
    <ChangelogEditorModal
      {...vm}
      onClose={close}
      handleOpenLivePreview={() => openChangelogPreview(vm.getCurrentDraftObject())}
    />
  )
}

// A sheet body only re-renders with its own state, so the draft lives here rather than in the tab.
export function openChangelogEditor({ item = null, loadChangelogs } = {}) {
  const { openSheet } = useUI.getState()
  openSheet(
    close => <ChangelogEditorSheet seedItem={item} loadChangelogs={loadChangelogs} close={close} />,
    { kind: 'center' }
  )
}
