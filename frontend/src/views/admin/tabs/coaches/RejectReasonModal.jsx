import React from 'react'

/**
 * The reject-reason dialog shared by both coach queues. `meta` is a node rather than fields so
 * each queue keeps its own identity line exactly as it was written.
 */
export default function RejectReasonModal({ title, meta, noteLabel, reasons, value, onChange, confirmLabel, busy, onCancel, onConfirm }) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 420,
          background: 'var(--surface-card, var(--surface))',
          borderRadius: 20,
          border: '1px solid var(--sep)',
          padding: 20,
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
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
    </div>
  )
}
