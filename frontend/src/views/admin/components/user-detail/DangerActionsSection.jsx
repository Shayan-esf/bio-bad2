import React from 'react'
import { confirmSheet } from '@app/sheets.jsx'

export default function DangerActionsSection({
  canDelete,
  u,
  doDelete,
  exportUser,
  pwInstance,
  resetPassword,
}) {
  return (
    <>
      {canDelete && (
        <button
          className="btn danger"
          style={{ margin: '14px 0 4px' }}
          onClick={() => confirmSheet({
            title: 'Delete ' + u.name + '?',
            message: 'Everything goes: their workouts, weigh-ins, routines, passkeys and notifications. This cannot be undone, and the invite code they joined with stays used. Download their data first if they might want it.',
            confirmText: 'Continue',
            danger: true,
            onConfirm: () => confirmSheet({
              title: 'Delete ' + u.name + ' for good?',
              message: 'Last chance. There’s no undo and no backup of this on the server.',
              confirmText: 'Delete account',
              danger: true,
              onConfirm: doDelete,
            }),
          })}
        >
          Delete account
        </button>
      )}

      <button className="btn" style={{ marginBottom: 4 }} onClick={exportUser}>
        Download their data
      </button>
      <div className="adm-hint">
        Deleting removes the account and every trace of its training history from this server.
      </div>

      {pwInstance && (
        <>
          <button className="btn" style={{ margin: '14px 0 4px' }} onClick={resetPassword}>
            Reset password
          </button>
          <div className="adm-hint">
            {u.password
              ? 'For a forgotten password: a one-time code lets them choose a new one. Their current password stops working at once.'
              : 'No password yet. A one-time code lets them set one. That’s the way back in after losing their only passkey.'}
          </div>
        </>
      )}
    </>
  )
}