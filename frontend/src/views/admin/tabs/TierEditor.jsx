import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { formatToman } from '@domains/subscription/lib/subscription.js'
import { PROTECTED_TIER_IDS } from '@domains/subscription/lib/admin-subscription.js'

const COLOR_PRESETS = [
  { name: 'خاکستری (ساده)', color: '#64748b' },
  { name: 'آبی اقیانوسی (بیوپاد)', color: '#0284c7' },
  { name: 'زمردی (پایه سلامت)', color: '#10b981' },
  { name: 'کهربایی (طلایی)', color: '#f59e0b' },
  { name: 'نیلی تیره', color: '#6366f1' },
  { name: 'مرجانی (انرژی)', color: '#ef4444' },
]

export default function TierEditor({
  currentTier,
  activeTab,
  updateTierField,
  toggleFeatureIncluded,
  updateFeatureText,
  removeFeature,
  handleAddFeature,
  autoCalculateHalfYear,
  newFeatureText,
  setNewFeatureText,
  newFeatureIncluded,
  setNewFeatureIncluded,
  handleRemoveTier,
}) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 280px', gap: 20 }}>
      {/* Left Form: Tier Details */}
      <div>
        {/* Row 1: Titles & Badges */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', display: 'block', marginBottom: 4 }}>
              نام پلن (فارسی)
            </label>
            <input
              type="text"
              value={currentTier.titleFa || ''}
              onChange={e => updateTierField('titleFa', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: 10,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                color: 'var(--label)',
                fontSize: 13,
                fontWeight: 800,
              }}
            />
          </div>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', display: 'block', marginBottom: 4 }}>
              نشان روی کارت (Badge)
            </label>
            <input
              type="text"
              placeholder="محبوب‌ترین / ویژه / کامل‌ترین"
              value={currentTier.badgeFa || ''}
              onChange={e => updateTierField('badgeFa', e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                borderRadius: 10,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                color: 'var(--label)',
                fontSize: 13,
              }}
            />
          </div>
        </div>

        {/* Row 2: Tagline & Color */}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', display: 'block', marginBottom: 4 }}>
            شعار / توضیح کوتاه
          </label>
          <input
            type="text"
            value={currentTier.taglineFa || ''}
            onChange={e => updateTierField('taglineFa', e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: 10,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              fontSize: 12.5,
            }}
          />
        </div>

        {/* Color Palette Picker */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', display: 'block', marginBottom: 6 }}>
            رنگ تم این پلن
          </label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {COLOR_PRESETS.map(c => (
              <button
                key={c.color}
                type="button"
                onClick={() => updateTierField('color', c.color)}
                title={c.name}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: c.color,
                  border: currentTier.color === c.color ? '3px solid var(--label)' : '1px solid transparent',
                  cursor: 'pointer',
                  transition: 'transform 0.1s ease',
                  transform: currentTier.color === c.color ? 'scale(1.15)' : 'none',
                }}
              />
            ))}
            <input
              type="color"
              value={currentTier.color || '#0284c7'}
              onChange={e => updateTierField('color', e.target.value)}
              style={{
                width: 28,
                height: 28,
                padding: 0,
                border: 0,
                borderRadius: 6,
                cursor: 'pointer',
              }}
              title="انتخاب رنگ دلخواه"
            />
          </div>
        </div>

        {/* Row 3: Pricing Inputs */}
        <div
          style={{
            padding: 12,
            borderRadius: 14,
            background: 'var(--surface-2)',
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
              قیمت‌گذاری دوره‌ها (تومان)
            </span>
            {currentTier.id !== 'basic' && (
              <button
                type="button"
                onClick={autoCalculateHalfYear}
                style={{
                  border: 0,
                  background: 'transparent',
                  color: '#0284c7',
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ⚡ محاسبه خودکار شش‌ماهه (-۲۰٪)
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--label-2)', display: 'block', marginBottom: 4 }}>
                قیمت ماهانه (تومان)
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                value={currentTier.monthlyPrice ?? 0}
                onChange={e => updateTierField('monthlyPrice', Number(e.target.value) || 0)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-card)',
                  color: 'var(--label)',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              />
              <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 3 }}>
                {formatToman(currentTier.monthlyPrice)} / ماه
              </div>
            </div>

            <div>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--label-2)', display: 'block', marginBottom: 4 }}>
                قیمت کل دوره ۶ ماهه (تومان)
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                value={currentTier.halfYearPrice ?? 0}
                onChange={e => updateTierField('halfYearPrice', Number(e.target.value) || 0)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-card)',
                  color: 'var(--label)',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              />
              <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 3 }}>
                {formatToman(currentTier.halfYearPrice)} / ۶ ماه
              </div>
            </div>
          </div>
        </div>

        {/* Row 4: Features Checklist Management */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
              ویژگی‌ها و امکانات پلن ({currentTier.features?.length || 0})
            </span>
            <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
              با کلیک روی آیکون تیک، دسترسی را فعال یا غیرفعال کنید
            </span>
          </div>

          {/* Add feature row */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <button
              type="button"
              onClick={() => setNewFeatureIncluded(!newFeatureIncluded)}
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                border: '1px solid var(--sep)',
                background: newFeatureIncluded ? '#10b98125' : 'var(--surface-2)',
                color: newFeatureIncluded ? '#10b981' : 'var(--label-3)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title={newFeatureIncluded ? 'شامل می‌شود (فعال)' : 'شامل نمی‌شود (غیرفعال)'}
            >
              <Icon name={newFeatureIncluded ? 'check' : 'x'} style={{ fontSize: 14 }} />
            </button>
            <input
              type="text"
              placeholder="عنوان ویژگی جدید (مثلاً: ردیابی ضربان و HRV)"
              value={newFeatureText}
              onChange={e => setNewFeatureText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAddFeature() }}
              style={{
                flex: 1,
                padding: '6px 12px',
                borderRadius: 10,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                color: 'var(--label)',
                fontSize: 12.5,
              }}
            />
            <Button size="sm" onClick={handleAddFeature}>
              افزودن
            </Button>
          </div>

          {/* Features list items */}
          <div
            style={{
              borderRadius: 12,
              border: '1px solid var(--sep)',
              background: 'var(--surface-card)',
              maxHeight: 280,
              overflowY: 'auto',
            }}
          >
            {(currentTier.features || []).map((feat, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  borderBottom: idx < currentTier.features.length - 1 ? '1px solid var(--sep)' : 'none',
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleFeatureIncluded(idx)}
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    border: 0,
                    background: feat.included ? '#10b98120' : '#ef444415',
                    color: feat.included ? '#10b981' : '#94a3b8',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  title={feat.included ? 'موجود در این پلن' : 'ناموجود در این پلن'}
                >
                  <Icon name={feat.included ? 'check' : 'x'} style={{ fontSize: 12 }} />
                </button>

                <input
                  type="text"
                  value={feat.textFa || ''}
                  onChange={e => updateFeatureText(idx, e.target.value)}
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 0,
                    color: feat.included ? 'var(--label)' : 'var(--label-3)',
                    textDecoration: feat.included ? 'none' : 'line-through',
                    fontSize: 12,
                    fontWeight: 600,
                    outline: 'none',
                  }}
                />

                <button
                  type="button"
                  onClick={() => removeFeature(idx)}
                  style={{
                    border: 0,
                    background: 'transparent',
                    color: 'var(--red)',
                    cursor: 'pointer',
                    padding: 4,
                    opacity: 0.7,
                  }}
                  title="حذف ویژگی"
                >
                  <Icon name="trash" style={{ fontSize: 13 }} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Custom Tier Delete option */}
        {!PROTECTED_TIER_IDS.includes(activeTab) && (
          <div style={{ marginTop: 16 }}>
            <Button variant="danger" size="sm" onClick={handleRemoveTier}>
              حذف این پلن سفارشی
            </Button>
          </div>
        )}
      </div>

      {/* Right Column: Live Buyer Card Preview */}
      <div>
        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label-2)', marginBottom: 8 }}>
          پیش‌نمایش زنده در صفحه خرید
        </div>

        <div
          style={{
            borderRadius: 20,
            padding: 16,
            background: `linear-gradient(135deg, ${currentTier.color}15 0%, var(--surface-card) 60%, ${currentTier.color}08 100%)`,
            border: `2px solid ${currentTier.color}45`,
            boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
            position: 'sticky',
            top: 10,
          }}
        >
          {/* Header preview */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: currentTier.color,
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="gem" style={{ fontSize: 16 }} />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--label)' }}>
                  پلن {currentTier.titleFa}
                </div>
                <div style={{ fontSize: 10, color: 'var(--label-3)' }}>
                  {currentTier.titleEn}
                </div>
              </div>
            </div>

            {currentTier.badgeFa && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: 99,
                  background: `${currentTier.color}25`,
                  color: currentTier.color,
                  border: `1px solid ${currentTier.color}40`,
                }}
              >
                {currentTier.badgeFa}
              </span>
            )}
          </div>

          <div style={{ fontSize: 11, color: 'var(--label-2)', marginBottom: 12, lineHeight: 1.5 }}>
            {currentTier.taglineFa}
          </div>

          {/* Price Preview */}
          <div
            style={{
              padding: 10,
              borderRadius: 12,
              background: 'var(--surface-2)',
              textAlign: 'center',
              marginBottom: 12,
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 900, color: currentTier.color }}>
              {formatToman(currentTier.monthlyPrice)}
              <span style={{ fontSize: 11, color: 'var(--label-3)', fontWeight: 600 }}> / ماهانه</span>
            </div>
            {currentTier.halfYearPrice > 0 && (
              <div style={{ fontSize: 10.5, color: 'var(--label-2)', marginTop: 2 }}>
                دوره ۶ ماهه: {formatToman(currentTier.halfYearPrice)}
              </div>
            )}
          </div>

          {/* Top 4 Features Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11 }}>
            {(currentTier.features || []).slice(0, 5).map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: f.included ? currentTier.color : '#94a3b8', fontSize: 12 }}>
                  {f.included ? '✓' : '✕'}
                </span>
                <span
                  style={{
                    color: f.included ? 'var(--label)' : 'var(--label-3)',
                    textDecoration: f.included ? 'none' : 'line-through',
                    fontSize: 11,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {f.textFa}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
