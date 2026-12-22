import React from 'react'
import { createPortal } from 'react-dom'
import { AvatarPickerSheet } from '@domains/companion/index.js'

export default function QuestionnaireAvatarModal({
  show,
  onClose,
  avatarId,
  onSelectAvatar,
}) {
  if (!show) return null

  return createPortal(
    <AvatarPickerSheet selectedId={avatarId} onSelect={onSelectAvatar} close={onClose} />,
    document.body,
  )
}
