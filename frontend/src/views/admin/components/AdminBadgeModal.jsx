import React, { useState } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import UserExclusiveBadge from '../../../components/ui/UserExclusiveBadge.jsx'
import {
  BADGE_PRESETS,
  BADGE_STYLES,
  BADGE_CATEGORIES,
  BADGE_EFFECTS,
} from '../../../lib/badges/exclusiveBadges.js'

const ICON_CHOICES = [
  { id: 'crown', label: 'تاج سلطنتی', emoji: '👑' },
  { id: 'gem', label: 'الماس', emoji: '💎' },
  { id: 'flame', label: 'آتش و گدازه', emoji: '🔥' },
  { id: 'bolt', label: 'صاعقه انرژی', emoji: '⚡' },
  { id: 'trophy', label: 'جام قهرمانی', emoji: '🏆' },
  { id: 'shield', label: 'سپر پولادین', emoji: '🛡️' },
  { id: 'star', label: 'ستاره درخشان', emoji: '🌟' },
  { id: 'medal', label: 'مدال طلا', emoji: '🎖️' },
  { id: 'arm', label: 'بازوی عضلانی', emoji: '🦾' },
  { id: 'heart', label: 'قلب و تندرستی', emoji: '❤️' },
  { id: 'sparkles', label: 'پرتوهای کیهانی', emoji: '✨' },
]

export default function AdminBadgeModal({
  user,
  currentBadge = null,
  onSave,
  onRemove,
  onClose,
}) {
  const [mode, setMode] = useState('preset') // 'preset' | 'custom'
  const [activeCategory, setActiveCategory] = useState('all')
  const [selectedPresetId, setSelectedPresetId] = useState(currentBadge?.id || 'gym_legend')

  // Preview options:
  const [previewTheme, setPreviewTheme] = useState('dark') // 'dark' | 'light'
  const [testModalTrigger, setTestModalTrigger] = useState(0)

  // Custom badge fields:
  const [customTitle, setCustomTitle] = useState(currentBadge?.title || '')
  const [customIcon, setCustomIcon] = useState(currentBadge?.icon || 'crown')
  const [customStyle, setCustomStyle] = useState(currentBadge?.styleType || 'gold')
  const [customEffect, setCustomEffect] = useState(currentBadge?.effect || 'shimmer')
  const [customDesc, setCustomDesc] = useState(currentBadge?.description || '')

  const [saving, setSaving] = useState(false)
  const [removing, setRemoving] = useState(false)

  // Filter presets by activeCategory
  const filteredPresets = BADGE_PRESETS.filter(p => {
    if (activeCategory === 'all') return true
    return p.category === activeCategory
  })

  // Determine active draft badge for live preview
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

  const handleRemove = async () => {
    if (!window.confirm(`آیا از حذف نشان اختصاصی ${user.name} اطمینان دارید؟`)) return
    try {
      setRemoving(true)
      await onRemove()
      onClose()
    } finally {
      setRemoving(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10000,
        background: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        direction: 'rtl',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 580,
          maxHeight: '92vh',
          borderRadius: 24,
          background: 'var(--surface, #1e1e24)',
          border: '1px solid var(--sep, rgba(255, 255, 255, 0.12))',
          boxShadow: '0 30px 70px rgba(0, 0, 0, 0.75)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'badgeScaleUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Header */}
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

        {/* Scrollable Body */}
        <div style={{ padding: '16px 20px', overflowY: 'auto', flex: 1 }}>

          {/* ================= LIVE DEMO SIMULATOR BOX ================= */}
          <div
            style={{
              padding: '16px',
              borderRadius: 18,
              background: previewTheme === 'dark' ? '#0e0e12' : '#f8fafc',
              color: previewTheme === 'dark' ? '#ffffff' : '#0f172a',
              border: '2px solid color-mix(in srgb, #f59e0b 45%, var(--sep, rgba(255,255,255,0.15)))',
              marginBottom: 16,
              boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
              position: 'relative',
              transition: 'background 0.2s ease, color 0.2s ease',
            }}
          >
            {/* Top Toolbar of the Simulator */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: '#10b981',
                    boxShadow: '0 0 8px #10b981',
                    display: 'inline-block',
                  }}
                />
                <span style={{ fontSize: 11, fontWeight: 800, color: previewTheme === 'dark' ? '#a1a1aa' : '#64748b' }}>
                  دموی تعاملی و زنده (Live Demo)
                </span>
              </div>

              {/* Light/Dark Toggle */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button
                  type="button"
                  onClick={() => setPreviewTheme(previewTheme === 'dark' ? 'light' : 'dark')}
                  style={{
                    fontSize: 11,
                    padding: '3px 9px',
                    borderRadius: 999,
                    border: '1px solid var(--sep)',
                    background: previewTheme === 'dark' ? 'rgba(255,255,255,0.1)' : '#e2e8f0',
                    color: previewTheme === 'dark' ? '#fff' : '#0f172a',
                    cursor: 'pointer',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                  title="تغییر تم پیش‌نمایش بین تیره و روشن"
                >
                  <span>{previewTheme === 'dark' ? '🌙 تم تیره' : '☀️ تم روشن'}</span>
                </button>
              </div>
            </div>

            {/* Simulated Today View Header */}
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 14,
                background: previewTheme === 'dark' ? 'rgba(255,255,255,0.04)' : '#ffffff',
                border: previewTheme === 'dark' ? '1px solid rgba(255,255,255,0.06)' : '1px solid #e2e8f0',
                boxShadow: previewTheme === 'dark' ? 'none' : '0 2px 8px rgba(0,0,0,0.04)',
                marginBottom: 10,
              }}
            >
              <div style={{ fontSize: 10, color: previewTheme === 'dark' ? '#71717a' : '#94a3b8', marginBottom: 4 }}>
                نمای واقعی در بالای صفحه «امروز» (هدر اصلی):
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <img src="/biopod_mark.svg" alt="" width={24} height={24} style={{ flexShrink: 0 }} />
                <span
                  style={{
                    fontSize: 17,
                    fontWeight: 900,
                    color: previewTheme === 'dark' ? '#ffffff' : '#0f172a',
                    letterSpacing: '-0.02em',
                  }}
                >
                  سلام {user?.name || 'ورزشکار'}
                </span>
                <UserExclusiveBadge
                  key={`demo-today-${testModalTrigger}`}
                  badge={draftBadge}
                  size="md"
                  interactive={true}
                />
              </div>
            </div>

            {/* Simulated Users Table Row Appearance */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                borderRadius: 10,
                background: previewTheme === 'dark' ? 'rgba(255,255,255,0.02)' : '#f1f5f9',
                fontSize: 11.5,
              }}
            >
              <span style={{ color: previewTheme === 'dark' ? '#a1a1aa' : '#64748b' }}>
                نمای مینیاتوری در جدول مدیریت کاربران:
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontWeight: 700, color: previewTheme === 'dark' ? '#ffffff' : '#0f172a' }}>{user?.name}</span>
                <UserExclusiveBadge
                  key={`demo-table-${testModalTrigger}`}
                  badge={draftBadge}
                  size="sm"
                  interactive={true}
                />
              </div>
            </div>

            {/* Click Test Prompt */}
            <div style={{ marginTop: 10, textAlign: 'center' }}>
              <button
                type="button"
                onClick={() => setTestModalTrigger(t => t + 1)}
                style={{
                  padding: '5px 12px',
                  borderRadius: 8,
                  border: '1px dashed color-mix(in srgb, #f59e0b 60%, var(--sep))',
                  background: 'transparent',
                  color: '#f59e0b',
                  fontSize: 11.5,
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Icon name="sparkles" size={13} />
                <span>برای تست مودال تقدیرنامه، روی بج بالا کلیک کنید 👆</span>
              </button>
            </div>
          </div>

          {/* Mode Switch Tabs (Preset vs Custom) */}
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

          {/* ================= PRESET MODE ================= */}
          {mode === 'preset' ? (
            <div>
              {/* Category Filter Chips */}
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

              {/* Presets Grid */}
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
            /* ================= CUSTOM BADGE DESIGNER ================= */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* Title */}
              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 5 }}>
                  عنوان اختصاصی نشان
                </label>
                <input
                  type="text"
                  placeholder="مثال: فاتح رکوردهای سینه، سفیر انرژی، استاد کالیستنیکس..."
                  value={customTitle}
                  onChange={e => setCustomTitle(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--sep)',
                    background: 'var(--surface)',
                    fontSize: 12.5,
                  }}
                />
              </div>

              {/* Icon Selector */}
              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 5 }}>
                  انتخاب نماد و آیکون
                </label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {ICON_CHOICES.map(ic => {
                    const isSel = customIcon === ic.id
                    return (
                      <button
                        key={ic.id}
                        type="button"
                        onClick={() => setCustomIcon(ic.id)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 8,
                          background: isSel ? 'var(--surface)' : 'var(--surface-2)',
                          border: isSel ? '2px solid #f59e0b' : '1px solid var(--sep)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                          fontSize: 11.5,
                          fontWeight: isSel ? 800 : 600,
                          color: isSel ? '#f59e0b' : 'var(--label-2)',
                        }}
                      >
                        <span style={{ fontSize: 16 }}>{ic.emoji}</span>
                        <span>{ic.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Visual Style Theme */}
              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 5 }}>
                  تم بصری و جلوه متالیک ({Object.keys(BADGE_STYLES).length} تم لوکس)
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {Object.entries(BADGE_STYLES).map(([k, s]) => {
                    const isSel = customStyle === k
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setCustomStyle(k)}
                        style={{
                          padding: '8px 10px',
                          borderRadius: 10,
                          border: isSel ? `2px solid ${s.textColor}` : '1px solid var(--sep)',
                          background: s.background,
                          color: s.textColor,
                          fontWeight: isSel ? 800 : 600,
                          fontSize: 11,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          boxShadow: isSel ? `0 0 10px ${s.glowColor}` : 'none',
                        }}
                      >
                        <span>{s.name.split(' (')[0]}</span>
                        <span
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            background: s.textColor,
                            boxShadow: `0 0 6px ${s.textColor}`,
                            display: 'inline-block',
                          }}
                        />
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Animation Effect */}
              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 5 }}>
                  جلوه پویایی و انیمیشن
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  {BADGE_EFFECTS.map(fx => {
                    const isSel = customEffect === fx.id
                    return (
                      <button
                        key={fx.id}
                        type="button"
                        onClick={() => setCustomEffect(fx.id)}
                        style={{
                          padding: '7px 10px',
                          borderRadius: 8,
                          border: isSel ? '2px solid #f59e0b' : '1px solid var(--sep)',
                          background: isSel ? 'color-mix(in srgb, #f59e0b 10%, var(--surface))' : 'var(--surface-2)',
                          color: isSel ? '#f59e0b' : 'var(--label-2)',
                          cursor: 'pointer',
                          textAlign: 'right',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 2,
                        }}
                      >
                        <span style={{ fontSize: 11, fontWeight: 800 }}>{fx.label}</span>
                        <span style={{ fontSize: 9.5, color: 'var(--label-3)' }}>{fx.desc}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Honorary Description */}
              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 5 }}>
                  متن تقدیرنامه و پیام اختصاصی به کاربر
                </label>
                <textarea
                  rows={2}
                  placeholder="مثال: اعطا شده بابت دستیابی به رکورد ۲۰۰ کیلوگرم اسکات و نظم بی‌نظیر تمرینی در بیو پاد."
                  value={customDesc}
                  onChange={e => setCustomDesc(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--sep)',
                    background: 'var(--surface)',
                    fontSize: 12,
                    lineHeight: 1.5,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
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
    </div>
  )
}
