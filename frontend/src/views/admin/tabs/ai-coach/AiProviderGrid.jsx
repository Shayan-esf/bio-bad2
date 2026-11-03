import React from 'react'
import { PROVIDER_METAS } from './ai-provider-metas.js'

export default function AiProviderGrid({ config, selectedProvider, onSelect }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(140px, 100%), 1fr))', gap: 10 }}>
      {Object.entries(PROVIDER_METAS).map(([key, meta]) => {
        const isSelected = selectedProvider === key
        const isActive = config?.activeProvider === key
        const hasKey = !!config?.providers?.[key]?.key

        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelect(key)}
            style={{
              padding: '12px 14px',
              borderRadius: 14,
              background: isSelected ? 'var(--surface)' : 'var(--surface-2)',
              border: isSelected ? `2px solid ${meta.color}` : '1px solid var(--sep)',
              textAlign: 'right',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 8,
              boxShadow: isSelected ? `0 4px 18px color-mix(in srgb, ${meta.color} 25%, transparent)` : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 99,
                  background: hasKey ? 'var(--green)' : 'var(--label-3)',
                }}
                title={hasKey ? 'کلید ذخیره شده است' : 'فاقد کلید'}
              />
              {isActive && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '2px 6px',
                    borderRadius: 6,
                    background: 'var(--acc)',
                    color: '#fff',
                  }}
                >
                  فعال روی سرور
                </span>
              )}
            </div>

            <div>
              <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--label)' }}>{meta.nameFa}</div>
              <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>{meta.tagFa}</div>
            </div>
          </button>
        )
      })}
    </div>
  )
}
