import React from 'react'
import { AvatarPickerSheet } from '@domains/companion/index.js'

export default function QuestionnaireAvatarModal({
  show,
  onClose,
  avatarId,
  onSelectAvatar,
}) {
  if (!show) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-[var(--surface-1)] border border-black/10 dark:border-white/10 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <AvatarPickerSheet
          selectedId={avatarId}
          onSelect={id => {
            onSelectAvatar(id)
            onClose()
          }}
          close={onClose}
        />
      </div>
    </div>
  )
}
