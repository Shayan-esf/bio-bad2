import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import UserExclusiveBadge from '@shared/ui/UserExclusiveBadge.jsx'
import { confirmSheet } from '@app/sheets.jsx'
import {
  BADGE_PRESETS,
  BADGE_STYLES,
  BADGE_CATEGORIES,
} from '@domains/badges/lib/exclusiveBadges.js'
import AdminBadgeSimulator from './AdminBadgeSimulator.jsx'
import AdminBadgeCustomForm from './AdminBadgeCustomForm.jsx'

export default function AdminBadgeModal({
  user,
  currentBadge = null,
  onSave,
  onRemove,
  onClose,
}) {
  const [mode, setMode] = useState('preset')
  const [activeCategory, setActiveCategory] = useState('all')
  const [selectedPresetId, setSelectedPresetId] = useState(currentBadge?.id || 'gym_legend')
  const [previewTheme, setPreviewTheme] = useState('dark')
  const [testModalTrigger, setTestModalTrigger] = useState(0)

  const [customTitle, setCustomTitle] = useState(currentBadge?.title || '')
  const [customIcon, setCustomIcon] = useState(currentBadge?.icon || 'crown')
  const [customStyle, setCustomStyle] = useState(currentBadge?.styleType || 'gold')
  const [customEffect, setCustomEffect] = useState(currentBadge?.effect || 'shimmer')
  const [customDesc, setCustomDesc] = useState(currentBadge?.description || '')

  const [saving, setSaving] = useState(false)
  const [removing, setRemoving] = useState(false)

  const filteredPresets = BADGE_PRESETS.filter(p => (activeCategory === 'all' ? true : p.category === activeCategory))

  let draftBadge = null
  if (mode === 'preset') {
    const p = BADGE_PRESETS.find(x => x.id === selectedPresetId) || BADGE_PRESETS[0]
    draftBadge = {
      ...p,
      assignedAt: currentBadge?.assignedAt || new Date().toISOString(),
      assignedBy: currentBadge?.assignedBy || 'مدیریت بیو پاد',
    }
  } else {
    draftBadge = {
      id: 'custom',
      title: customTitle.trim() || 'عنوان نشان افتخاری',
      icon: customIcon,
      styleType: customStyle,
      effect: customEffect,
      color: BADGE_STYLES[customStyle]?.textColor || '#f59e0b',
      description: customDesc.trim() || 'اعطا شده بابت دستیابی به رکوردهای درخشان و نظم تمرینی.',
      assignedAt: currentBadge?.assignedAt || new Date().toISOString(),
      assignedBy: currentBadge?.assignedBy || 'مدیریت بیو پاد',
    }
  }

  const handleApply = async () => {
    if (mode === 'custom' && !customTitle.trim()) {
      alert('لطفاً عنوان نشان را وارد کنید')
      return
    }
    try {
      setSaving(true)
      await onSave(draftBadge)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  const handleRemove = () => {
    confirmSheet({
      title: 'حذف نشان اختصاصی',
      message: `آیا از حذف نشان اختصاصی ${user.name} اطمینان دارید؟`,
      confirmText: 'حذف نشان',
      danger: true,
      onConfirm: async () => {
        try {
          setRemoving(true)
          await onRemove()
          onClose()
        } finally {
          setRemoving(false)
        }
      },
    })
  }

  return (
    <div
      className="adm-modal"
      style={{
        width: 'min(92vw, 580px)',
        maxHeight: 'min(92vh, calc(100dvh - 24px))',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        direction: 'rtl',
      }}
    >
      <div
        style={{
          padding: '16px 20px',
          borderBottom: '1px solid var(--sep, rgba(255,255,255,0.08))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(245, 158, 11, 0.35)',
            }}
          >
            <Icon name="crown" size={20} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: 'var(--label)' }}>
              آزمایشگاه و استودیو طراحی نشان افتخاری
            </h3>
            <div style={{ fontSize: 11.5, color: 'var(--label-2)' }}>
              تنظیم نشان اختصاصی برای ورزشکار: <strong>{user?.name}</strong>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="iconbtn"
          onClick={onClose}
          style={{ width: 32, height: 32 }}
        >
          <Icon name="xmark" size={16} />
        </button>
      </div>

      <div style={{ padding: '16px 20px', overflowY: 'auto', flex: 1 }}>
        <AdminBadgeSimulator
          user={user}
          draftBadge={draftBadge}
          previewTheme={previewTheme}
          setPreviewTheme={setPreviewTheme}
          testModalTrigger={testModalTrigger}
          setTestModalTrigger={setTestModalTrigger}
        />

        <div
          style={{
            display: 'flex',
            background: 'var(--surface-2, rgba(255,255,255,0.05))',
            padding: 3,
            borderRadius: 12,
            marginBottom: 14,
          }}
        >
          <button
            type="button"
            onClick={() => setMode('preset')}
            style={{
              flex: 1,
              padding: '8px 14px',
              borderRadius: 10,
              border: 'none',
              background: mode === 'preset' ? 'var(--surface)' : 'transparent',
              color: mode === 'preset' ? 'var(--label)' : 'var(--label-2)',
              fontWeight: mode === 'preset' ? 800 : 600,
              fontSize: 12.5,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            الگوهای آماده و متنوع ({BADGE_PRESETS.length} مدل)
          </button>
          <button
            type="button"
            onClick={() => setMode('custom')}
            style={{
              flex: 1,
              padding: '8px 14px',
              borderRadius: 10,
              border: 'none',
              background: mode === 'custom' ? 'var(--surface)' : 'transparent',
              color: mode === 'custom' ? 'var(--label)' : 'var(--label-2)',
              fontWeight: mode === 'custom' ? 800 : 600,
              fontSize: 12.5,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            طراحی نشان سفارشی و تخصصی ✨
          </button>
        </div>

        {mode === 'preset' ? (
          <div>
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 10 }}>
              {BADGE_CATEGORIES.map(cat => {
                const isAct = activeCategory === cat.id
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      border: isAct ? '1px solid #f59e0b' : '1px solid var(--sep)',
                      background: isAct ? 'color-mix(in srgb, #f59e0b 16%, var(--surface-2))' : 'var(--surface-2)',
                      color: isAct ? '#f59e0b' : 'var(--label-2)',
                      fontWeight: isAct ? 800 : 600,
                      fontSize: 11,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 }}>
              {filteredPresets.map(p => {
                const isSelected = selectedPresetId === p.id
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedPresetId(p.id)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 14,
                      background: isSelected
                        ? 'color-mix(in srgb, #f59e0b 15%, var(--surface-2))'
                        : 'var(--surface-2, rgba(255,255,255,0.03))',
                      border: isSelected
                        ? '2px solid #f59e0b'
                        : '1px solid var(--sep, rgba(255,255,255,0.08))',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 20 }}>{p.emoji}</span>
                      <UserExclusiveBadge badge={p} size="sm" interactive={false} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 12.5, color: 'var(--label)' }}>
                        {p.title}
                      </div>
                      <div style={{ fontSize: 10.5, color: 'var(--label-2)', lineHeight: 1.4, marginTop: 2 }}>
                        {p.description}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <AdminBadgeCustomForm
            customTitle={customTitle}
            setCustomTitle={setCustomTitle}
            customIcon={customIcon}
            setCustomIcon={setCustomIcon}
            customStyle={customStyle}
            setCustomStyle={setCustomStyle}
            customEffect={customEffect}
            setCustomEffect={setCustomEffect}
            customDesc={customDesc}
            setCustomDesc={setCustomDesc}
          />
        )}
      </div>

      <div
        style={{
          padding: '14px 20px',
          borderTop: '1px solid var(--sep, rgba(255,255,255,0.08))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          background: 'var(--surface-2, rgba(255,255,255,0.02))',
        }}
      >
        {currentBadge ? (
          <button
            type="button"
            className="btn danger"
            onClick={handleRemove}
            disabled={removing || saving}
            style={{ fontSize: 12, padding: '7px 12px' }}
          >
            {removing ? 'در حال حذف...' : 'حذف نشان کاربر'}
          </button>
        ) : (
          <div />
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn"
            onClick={onClose}
            disabled={saving || removing}
            style={{ fontSize: 12, padding: '7px 14px' }}
          >
            انصراف
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={handleApply}
            disabled={saving || removing}
            style={{
              fontSize: 12,
              padding: '8px 20px',
              fontWeight: 800,
              background: '#f59e0b',
              borderColor: '#f59e0b',
              color: '#000',
              boxShadow: '0 2px 10px rgba(245, 158, 11, 0.4)',
            }}
          >
            {saving ? 'در حال ثبت...' : 'تایید و اعطای نشان به کاربر'}
          </button>
        </div>
      </div>
    </div>
  )
}
