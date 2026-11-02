import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function AiEngineHeader({ activeMeta }) {
  return (
    <div className="card" style={{ margin: 0, padding: '18px 20px' }}>
      <div className="row between" style={{ flexWrap: 'wrap', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #8b5cf6, var(--acc))',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(139, 92, 246, 0.35)',
            }}
          >
            <Icon name="sparkles" size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: 17 }}>موتور هوش مصنوعی و کلیدهای API</h2>
              <span
                style={{
                  padding: '3px 8px',
                  borderRadius: 999,
                  background: 'rgba(16, 185, 129, 0.15)',
                  color: '#059669',
                  fontSize: 11,
                  fontWeight: 800,
                }}
              >
                سرویس متصل
              </span>
            </div>
            <div className="adm-lead" style={{ margin: '4px 0 0' }}>
              تنظیم کلیدهای دسترسی (Gemini، OpenAI، Claude، DeepSeek، TokenHarbor)، پینگ زنده و سقف مصرف کاربران.
            </div>
          </div>
        </div>

        {/* Current Active Engine Badge */}
        <div
          style={{
            padding: '8px 14px',
            borderRadius: 12,
            background: 'var(--surface-2)',
            border: `1.5px solid ${activeMeta?.color || 'var(--acc)'}`,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: 10.5, color: 'var(--label-3)' }}>ارائه‌دهنده فعال کل سیستم</div>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--label)', marginTop: 1 }}>
              {activeMeta?.nameFa}
            </div>
          </div>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: 99,
              background: activeMeta?.color || 'var(--green)',
              boxShadow: `0 0 10px ${activeMeta?.color || 'var(--green)'}`,
            }}
          />
        </div>
      </div>
    </div>
  )
}
