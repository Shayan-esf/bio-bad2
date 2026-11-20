import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { COACH_GATEABLE_MODULES, countOn } from './coach-feature-modules.js'

export default function CoachPackEditModal({
  pack,
  currentTemplate,
  onClose,
  onSave,
}) {
  const [name, setName] = useState(pack?.name || '')
  const [features, setFeatures] = useState(() => ({ ...(pack?.features || {}) }))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const activeCount = countOn(features)

  const handleToggle = id => {
    setFeatures(prev => ({
      ...prev,
      [id]: !prev[id],
    }))
  }

  const handleSelectAll = () => {
    const all = {}
    COACH_GATEABLE_MODULES.forEach(m => {
      all[m.id] = true
    })
    setFeatures(all)
  }

  const handleClearAll = () => {
    const none = {}
    COACH_GATEABLE_MODULES.forEach(m => {
      none[m.id] = false
    })
    setFeatures(none)
  }

  const handleCopyCurrent = () => {
    if (currentTemplate) {
      setFeatures({ ...currentTemplate })
    }
  }

  const handleSubmit = async e => {
    if (e) e.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) {
      setError('نام پک نمی‌تواند خالی باشد.')
      return
    }
    setError(null)
    setSaving(true)
    try {
      const ok = await onSave({
        id: pack?.id,
        name: cleanName,
        features,
      })
      if (ok) onClose()
    } catch (err) {
      setError(err?.message || 'خطا در ذخیره پک')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="adm-modal"
      style={{
        width: 'min(92vw, 460px)',
        maxHeight: 'min(90vh, calc(100dvh - 24px))',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        direction: 'rtl',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '1px solid var(--sep)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: 'rgba(99,102,241,0.12)',
              color: '#6366F1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="pencil" size={17} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: 'var(--label)' }}>
              ویرایش پک ماژول
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: 11, fontWeight: 600, color: 'var(--label-3)' }}>
              تغییر نام و ماژول‌های فعال در این پک
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            border: 0,
            background: 'var(--surface-2)',
            color: 'var(--label-2)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="xmark" size={14} />
        </button>
      </div>

      {/* Body */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          padding: '16px 20px',
          overflowY: 'auto',
          flex: 1,
        }}
      >
        {/* Name Field */}
        <div>
          <label
            htmlFor="pack-name-input"
            style={{ display: 'block', fontSize: 11.5, fontWeight: 800, color: 'var(--label)', marginBottom: 6 }}
          >
            نام پک
          </label>
          <input
            id="pack-name-input"
            type="text"
            value={name}
            onChange={e => {
              setName(e.target.value)
              if (error) setError(null)
            }}
            placeholder="مثلاً: شروع سریع، ویژه، پایه..."
            style={{
              width: '100%',
              padding: '9px 12px',
              borderRadius: 10,
              border: `1px solid ${error ? 'var(--red)' : 'var(--sep)'}`,
              background: 'var(--surface-2)',
              color: 'var(--label)',
              fontSize: 13,
              fontWeight: 700,
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          {error && (
            <div style={{ marginTop: 4, fontSize: 11, fontWeight: 700, color: 'var(--red)' }}>
              {error}
            </div>
          )}
        </div>

        {/* Quick Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
          <span style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--label-2)' }}>
            ماژول‌های فعال ({toPersianDigits(activeCount)} از {toPersianDigits(COACH_GATEABLE_MODULES.length)})
          </span>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleSelectAll}
              style={{
                padding: '4px 8px',
                borderRadius: 7,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                color: 'var(--label-2)',
                fontSize: 10.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              انتخاب همه
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              style={{
                padding: '4px 8px',
                borderRadius: 7,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                color: 'var(--label-2)',
                fontSize: 10.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              غیرفعال‌سازی همه
            </button>
            {currentTemplate && (
              <button
                type="button"
                onClick={handleCopyCurrent}
                style={{
                  padding: '4px 8px',
                  borderRadius: 7,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  color: 'var(--label-2)',
                  fontSize: 10.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                کپی از الگوی صفحه
              </button>
            )}
          </div>
        </div>

        {/* Module Chips List */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
          {COACH_GATEABLE_MODULES.map(module => {
            const on = features?.[module.id] === true
            return (
              <button
                key={module.id}
                type="button"
                onClick={() => handleToggle(module.id)}
                aria-pressed={on}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  borderRadius: 10,
                  border: `1px solid ${on ? 'rgba(5,150,105,0.45)' : 'var(--sep)'}`,
                  background: on ? 'rgba(5,150,105,0.08)' : 'var(--surface-2)',
                  color: on ? 'var(--label)' : 'var(--label-3)',
                  cursor: 'pointer',
                  textAlign: 'right',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                  <Icon name={module.icon} size={14} />
                  <span style={{ fontSize: 11.5, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {module.label}
                  </span>
                </div>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: on ? '#059669' : 'var(--sep)',
                    flexShrink: 0,
                  }}
                />
              </button>
            )
          })}
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 8,
            marginTop: 8,
            paddingTop: 12,
            borderTop: '1px solid var(--sep)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            style={{
              padding: '8px 16px',
              borderRadius: 10,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              fontSize: 12,
              fontWeight: 700,
              cursor: saving ? 'default' : 'pointer',
            }}
          >
            انصراف
          </button>
          <button
            type="submit"
            disabled={saving || !name.trim()}
            style={{
              padding: '8px 18px',
              borderRadius: 10,
              border: 0,
              background: '#059669',
              color: '#fff',
              fontSize: 12,
              fontWeight: 900,
              cursor: saving || !name.trim() ? 'default' : 'pointer',
              opacity: saving || !name.trim() ? 0.6 : 1,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {saving ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
          </button>
        </div>
      </form>
    </div>
  )
}

export function openPackEditor({ pack, currentTemplate, onSave }) {
  return useUI.getState().openSheet(
    close => (
      <CoachPackEditModal
        pack={pack}
        currentTemplate={currentTemplate}
        onClose={close}
        onSave={onSave}
      />
    ),
    { kind: 'center' }
  )
}
