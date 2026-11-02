import React from 'react'

export default function AiModelFields({ selectedMeta, currentBaseUrl, setCurrentBaseUrl, currentModel, setCurrentModel }) {
  return (
    <>
      {/* Base URL & Model */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
              آدرس پایه سرور (Base URL)
            </label>
            <button
              type="button"
              onClick={() => setCurrentBaseUrl(selectedMeta.officialBaseUrl)}
              style={{ background: 'transparent', border: 0, color: 'var(--acc)', fontSize: 11, cursor: 'pointer' }}
            >
              تنظیم پیش‌فرض رسمی
            </button>
          </div>
          <input
            type="text"
            value={currentBaseUrl}
            onChange={e => setCurrentBaseUrl(e.target.value)}
            placeholder={selectedMeta.defaultBaseUrl}
            style={{
              width: '100%',
              padding: '11px 14px',
              borderRadius: 12,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              direction: 'ltr',
              fontSize: 13,
              fontFamily: 'monospace',
            }}
          />
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
              شناسه مدل (Model Name)
            </label>
          </div>
          <input
            type="text"
            value={currentModel}
            onChange={e => setCurrentModel(e.target.value)}
            placeholder={selectedMeta.defaultModel}
            style={{
              width: '100%',
              padding: '11px 14px',
              borderRadius: 12,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              direction: 'ltr',
              fontSize: 13,
              fontFamily: 'monospace',
            }}
          />
        </div>
      </div>

      {/* Popular Model Quick Chips */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 11, color: 'var(--label-3)' }}>مدل‌های پیشنهادی:</span>
        {selectedMeta.popularModels.map(m => (
          <button
            key={m}
            type="button"
            onClick={() => setCurrentModel(m)}
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              border: '1px solid var(--sep)',
              background: currentModel === m ? selectedMeta.color : 'var(--surface-2)',
              color: currentModel === m ? '#fff' : 'var(--label-2)',
              fontSize: 11,
              fontFamily: 'monospace',
              cursor: 'pointer',
            }}
          >
            {m}
          </button>
        ))}
      </div>
    </>
  )
}
