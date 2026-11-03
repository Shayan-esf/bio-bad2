import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { EDITOR_TABS } from './lib/plan-editor-model.js'

export default function PlanEditorTabs({ editorTab, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 8, padding: '8px 14px', background: 'var(--surface-2)', overflowX: 'auto', scrollbarWidth: 'none' }}>
      {EDITOR_TABS.map(t => (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          style={{
            padding: '6px 14px',
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 700,
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            whiteSpace: 'nowrap',
            flexShrink: 0,
            background: editorTab === t.id ? 'var(--acc)' : 'transparent',
            color: editorTab === t.id ? 'var(--on-acc, #fff)' : 'var(--label-2)',
          }}
        >
          <Icon name={t.icon} size={14} />
          <span>{t.label}</span>
        </button>
      ))}
    </div>
  )
}
