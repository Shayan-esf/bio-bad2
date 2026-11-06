import React, { useState } from 'react'
import { useUI } from '@store/ui/useUI.js'

/**
 * The reject-reason dialog shared by both coach queues. `meta` is a node rather than fields so
 * each queue keeps its own identity line exactly as it was written.
 *
 * It renders inside the app's shared sheet container (openRejectReason): the wrapper card is
 * `.center`, so only the content, its padding and its width belong here.
 */
export default function RejectReasonModal({ title, meta, noteLabel, reasons, value, onChange, confirmLabel, busy, onCancel, onConfirm }) {
  return (
    <div
      className="adm-modal"
      style={{
        width: 'min(88vw, 420px)',
        padding: 20,
        direction: 'rtl',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
          {title}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            border: 0,
            background: 'var(--surface-2)',
            color: 'var(--label-2)',
            cursor: 'pointer',
          }}
        >
          ✕
        </button>
      </div>

      <div style={{ fontSize: 12, color: 'var(--label-2)', marginBottom: 12 }}>
        {meta}
      </div>

      <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
        انتخاب علت متداول:
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
        {reasons.map(reason => (
          <button
            key={reason}
            type="button"
            onClick={() => onChange(reason)}
            style={{
              padding: '5px 10px',
              borderRadius: 8,
              fontSize: 11,
              fontWeight: 600,
              border: '1px solid var(--sep)',
              cursor: 'pointer',
              background: value === reason ? 'var(--acc)' : 'var(--surface-2)',
              color: value === reason ? 'var(--on-acc)' : 'var(--label-2)',
            }}
          >
            {reason}
          </button>
        ))}
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          {noteLabel}
        </label>
        <textarea
          rows={3}
          value={value}
          onChange={e => onChange(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 12px',
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            color: 'var(--label)',
            fontSize: 12,
            resize: 'none',
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          disabled={busy}
          onClick={onConfirm}
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 10,
            border: 0,
            background: 'var(--red)',
            color: '#fff',
            fontSize: 12.5,
            fontWeight: 800,
            cursor: 'pointer',
            opacity: busy ? 0.5 : 1,
          }}
        >
          {confirmLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          style={{
            padding: '10px 16px',
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            color: 'var(--label)',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          انصراف
        </button>
      </div>
    </div>
  )
}

/**
 * The reason is typed here rather than in the queue's state, and the sheet closes only when
 * `submit` resolves truthy: a failed request leaves the text on screen, as it did before.
 */
function RejectReasonSheet({ title, meta, noteLabel, reasons, initialNote, confirmLabel, submit, close }) {
  const [value, setValue] = useState(initialNote || '')
  const [busy, setBusy] = useState(false)

  const confirm = async () => {
    if (busy) return
    setBusy(true)
    try {
      if (await submit(value)) close()
    } finally {
      setBusy(false)
    }
  }

  return (
    <RejectReasonModal
      title={title}
      meta={meta}
      noteLabel={noteLabel}
      reasons={reasons}
      value={value}
      onChange={setValue}
      confirmLabel={confirmLabel}
      busy={busy}
      onCancel={close}
      onConfirm={confirm}
    />
  )
}

export function openRejectReason({ title, meta, noteLabel, reasons, initialNote, confirmLabel, submit }) {
  return useUI.getState().openSheet(
    close => (
      <RejectReasonSheet
        title={title}
        meta={meta}
        noteLabel={noteLabel}
        reasons={reasons}
        initialNote={initialNote}
        confirmLabel={confirmLabel}
        submit={submit}
        close={close}
      />
    ),
    // Nothing closed this dialog by tapping behind it, and a half-typed reason is worth more
    // than a stray tap, so the sheet stays locked while it is open.
    { kind: 'center', locked: true }
  )
}
