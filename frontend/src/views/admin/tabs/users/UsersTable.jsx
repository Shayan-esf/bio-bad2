import React from 'react'
import UserRow from './UserRow.jsx'
import UsersEmptyState from './UsersEmptyState.jsx'

export default function UsersTable({
  users = [],
  openUser,
  search = '',
  onClearSearch,
  onQuickGhost,
  onOpenCoach,
  selectionMode = false,
  selectedIds = [],
  currentUserId = null,
  onToggleSelect,
}) {
  return (
    <div className="card" style={{ margin: 0, padding: 0, overflow: 'hidden' }}>
      <div className="list" style={{ gap: 0 }}>
        {users.map(u => (
          <UserRow
            key={u.id}
            user={u}
            openUser={openUser}
            onQuickGhost={onQuickGhost}
            onOpenCoach={onOpenCoach}
            selectable={selectionMode}
            selected={selectedIds.includes(u.id)}
            selectDisabled={Boolean(currentUserId && u.id === currentUserId)}
            onToggleSelect={onToggleSelect}
          />
        ))}

        {users.length === 0 && (
          <UsersEmptyState search={search} onClearSearch={onClearSearch} />
        )}
      </div>
    </div>
  )
}
