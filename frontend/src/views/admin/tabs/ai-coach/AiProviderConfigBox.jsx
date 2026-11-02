import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import AiModelFields from './AiModelFields.jsx'
import AiTestResultBox from './AiTestResultBox.jsx'

export default function AiProviderConfigBox({
  config, selectedMeta, selectedProvider, showKey, setShowKey, currentKey, setCurrentKey, onPasteKey,
  currentBaseUrl, setCurrentBaseUrl, currentModel, setCurrentModel, testResult, testing, saving,
  onTest, onSave,
}) {
  return (
    <div className="card" style={{ margin: 0, padding: 22, borderTop: `4px solid ${selectedMeta.color}` }}>
      <div className="row between" style={{ marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16 }}>
            پیکربندی کلید و دسترسی: {selectedMeta.nameFa}
          </h3>
          <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 4 }}>
            کلید وارد شده در سرور به صورت ایمن نگهداری شده و در ارتباط‌های هوش مصنوعی مربی و چت استفاده می‌شود.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {config?.providers?.[selectedProvider]?.key && (
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: 8,
                background: 'rgba(16, 185, 129, 0.12)',
                color: '#059669',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
              }}
            >
              <Icon name="check" size={13} />
              <span>کلید فعال در پایگاه داده</span>
            </span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* API Key Input */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
              کلید دسترسی (API Key)
            </label>
            <div style={{ display: 'flex', gap: 10, fontSize: 11.5 }}>
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                style={{ background: 'transparent', border: 0, color: 'var(--acc)', cursor: 'pointer', fontWeight: 700 }}
              >
                {showKey ? 'مخفی کردن کلید' : 'نمایش کلید'}
              </button>
              <button
                type="button"
                onClick={onPasteKey}
                style={{ background: 'transparent', border: 0, color: 'var(--label-2)', cursor: 'pointer' }}
              >
                الصاق از کلیپ‌بورد
              </button>
            </div>
          </div>

          <div style={{ position: 'relative' }}>
            <input
              type={showKey ? 'text' : 'password'}
              value={currentKey}
              onChange={e => setCurrentKey(e.target.value)}
              placeholder={selectedMeta.keyPlaceholder}
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: 12,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                color: 'var(--label)',
                fontFamily: 'monospace',
                fontSize: 13,
                direction: 'ltr',
                letterSpacing: '0.04em',
              }}
            />
          </div>
          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
            فرمت مورد انتظار: {selectedMeta.keyPrefix}
          </div>
        </div>

        <AiModelFields
          selectedMeta={selectedMeta}
          currentBaseUrl={currentBaseUrl}
          setCurrentBaseUrl={setCurrentBaseUrl}
          currentModel={currentModel}
          setCurrentModel={setCurrentModel}
        />

        {/* Test Connection Result Box */}
        {testResult && (
          <AiTestResultBox testResult={testResult} />
        )}

        {/* Action Buttons: Test Connection & Save */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={onTest}
            disabled={testing}
            className="btn"
            style={{
              padding: '10px 18px',
              borderRadius: 12,
              fontSize: 13,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              cursor: 'pointer',
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
            }}
          >
            <Icon name="activity" size={15} />
            <span>{testing ? 'درحال ارسال پینگ...' : 'تست زنده اتصال (Ping Test)'}</span>
          </button>

          <button
            type="button"
            onClick={() => onSave(false)}
            disabled={saving}
            className="btn"
            style={{
              padding: '10px 18px',
              borderRadius: 12,
              fontSize: 13,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              cursor: 'pointer',
            }}
          >
            <span>{saving ? 'درحال ذخیره...' : 'ذخیره کلید برای این ارائه‌دهنده'}</span>
          </button>

          <button
            type="button"
            onClick={() => onSave(true)}
            disabled={saving}
            className="btn primary"
            style={{
              padding: '10px 22px',
              borderRadius: 12,
              fontSize: 13,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              cursor: 'pointer',
              background: selectedMeta.color,
              color: '#ffffff',
              border: 0,
            }}
          >
            <Icon name="sparkles" size={15} />
            <span>انتخاب به عنوان موتور فعال سراسری</span>
          </button>
        </div>
      </div>
    </div>
  )
}
