import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'

export default function AdminRemarketingTab() {
  const toast = useUI(s => s.toast)
  const [rules, setRules] = useState([])
  const [discountCodes, setDiscountCodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [filterCategory, setFilterCategory] = useState('all') // all | workout | remarketing | health
  const [search, setSearch] = useState('')

  const loadData = async () => {
    try {
      setLoading(true)
      const [rulesRes, codesRes] = await Promise.all([
        api('/api/remarketing/rules'),
        api('/api/admin/subscription-codes').catch(() => ({ codes: [] })),
      ])
      if (rulesRes?.rules) setRules(rulesRes.rules)
      if (codesRes?.codes) setDiscountCodes(codesRes.codes)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری تنظیمات ریمارکتینگ')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleToggle = (id) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r))
  }

  const handleChangeField = (id, field, value) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r))
  }

  const handleSaveAll = async () => {
    try {
      setSaving(true)
      await api('/api/admin/remarketing/rules', {
        method: 'POST',
        body: JSON.stringify({ rules }),
      })
      toast('تمام قوانین و سناریوهای ریمارکتینگ با موفقیت ذخیره شدند.')
    } catch (err) {
      toast(err.message || 'خطا در ذخیره‌سازی قوانین')
    } finally {
      setSaving(false)
    }
  }

  const categories = [
    { id: 'all', label: 'همه تریگرها', icon: 'sparkles' },
    { id: 'workout', label: 'یادآورهای ورزشی و استریک', icon: 'dumbbell' },
    { id: 'remarketing', label: 'ریمارکتینگ و فروش اشتراک', icon: 'star' },
    { id: 'health', label: 'سلامت و ریکاوری فیزیولوژی', icon: 'heart' },
  ]

  const categoryMeta = {
    workout: { label: 'ورزشی و نگه‌داشت', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.12)' },
    remarketing: { label: 'تبدیل و فروش', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)' },
    health: { label: 'لایف‌استایل و ریکاوری', color: '#0284c7', bg: 'rgba(2, 132, 199, 0.12)' },
  }

  const filteredRules = rules.filter(r => {
    if (filterCategory !== 'all' && r.category !== filterCategory) return false
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      const title = (r.titleFa || '').toLowerCase()
      const desc = (r.descFa || '').toLowerCase()
      return title.includes(q) || desc.includes(q)
    }
    return true
  })

  const enabledCount = rules.filter(r => r.enabled).length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Top Banner Header */}
      <div className="card" style={{ margin: 0, padding: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 16,
                background: 'linear-gradient(135deg, #8b5cf6, #0284c7)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 16px color-mix(in srgb, #8b5cf6 35%, transparent)',
                flexShrink: 0,
              }}
            >
              <Icon name="sparkles" size={24} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>مرکز هوشمندسازی، یادآورها و ریمارکتینگ خودکار</h2>
              <div className="adm-lead" style={{ margin: '4px 0 0', fontSize: 13 }}>
                مدیریت تریگرهای اعلان هوشمند در صفحه امروز: یادآوری روزانه تمرین، نجات استریک، نرخ تمدید اشتراک و ریکاوری بدن.
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                padding: '7px 14px',
                borderRadius: 12,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                fontSize: 12.5,
                fontWeight: 700,
                color: 'var(--label)',
              }}
            >
              <span style={{ color: 'var(--green)' }}>{toPersianDigits(enabledCount)}</span> فعال از{' '}
              {toPersianDigits(rules.length)} سناریو
            </div>

            <button
              onClick={handleSaveAll}
              disabled={saving}
              className="btn primary"
              style={{
                padding: '10px 18px',
                borderRadius: 12,
                fontWeight: 800,
                fontSize: 13.5,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: saving ? 'wait' : 'pointer',
                boxShadow: '0 4px 12px color-mix(in srgb, var(--acc) 30%, transparent)',
              }}
            >
              <Icon name="check" size={16} />
              <span>{saving ? 'درحال ذخیره‌سازی...' : 'ذخیره تمام تغییرات'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ margin: 0, padding: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            {categories.map(c => {
              const active = filterCategory === c.id
              return (
                <button
                  key={c.id}
                  onClick={() => setFilterCategory(c.id)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 10,
                    border: `1px solid ${active ? 'var(--acc)' : 'var(--sep)'}`,
                    background: active ? 'var(--acc)' : 'var(--surface-2)',
                    color: active ? '#fff' : 'var(--label)',
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon name={c.icon} size={15} />
                  <span>{c.label}</span>
                </button>
              )
            })}
          </div>

          <div style={{ minWidth: 220 }}>
            <input
              type="text"
              placeholder="جستجو در سناریوها..."
              value={search}
              onChange={e => setSearch(e.target.value)}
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
        </div>
      </div>

      {/* Trigger Rules List */}
      {loading ? (
        <div className="card" style={{ margin: 0, padding: 30, textAlign: 'center', color: 'var(--label-3)' }}>
          درحال بارگذاری سناریوها...
        </div>
      ) : filteredRules.length === 0 ? (
        <div className="card" style={{ margin: 0, padding: 30, textAlign: 'center', color: 'var(--label-3)' }}>
          سناریویی با این مشخصات یافت نشد.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filteredRules.map(rule => {
            const cat = categoryMeta[rule.category] || categoryMeta.workout

            return (
              <div
                key={rule.id}
                className="card"
                style={{
                  margin: 0,
                  padding: 20,
                  border: `1px solid ${rule.enabled ? cat.color : 'var(--sep)'}`,
                  background: rule.enabled ? 'var(--surface)' : 'var(--surface-2)',
                  opacity: rule.enabled ? 1 : 0.65,
                  transition: 'all 0.2s ease',
                }}
              >
                {/* Header Row: Title & Toggle */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 11,
                        background: cat.bg,
                        color: cat.color,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon name={rule.icon || 'bell'} size={18} />
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 800,
                            padding: '2px 8px',
                            borderRadius: 6,
                            background: cat.bg,
                            color: cat.color,
                          }}
                        >
                          {cat.label}
                        </span>
                        <span style={{ fontSize: 11, color: 'var(--label-3)', fontFamily: 'monospace' }}>
                          ID: {rule.id}
                        </span>
                      </div>
                      <div style={{ fontWeight: 800, fontSize: 14.5, color: 'var(--label)', marginTop: 2 }}>
                        {rule.titleFa}
                      </div>
                    </div>
                  </div>

                  {/* Switch Toggle */}
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: rule.enabled ? 'var(--green)' : 'var(--label-3)' }}>
                      {rule.enabled ? 'فعال در سیستم' : 'غیرفعال'}
                    </span>
                    <input
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={() => handleToggle(rule.id)}
                      style={{ width: 18, height: 18, cursor: 'pointer' }}
                    />
                  </label>
                </div>

                {/* Form Fields Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
                  {/* Left Column: Title & Description */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                        عنوان پیام اعلان
                      </label>
                      <input
                        type="text"
                        value={rule.titleFa || ''}
                        onChange={e => handleChangeField(rule.id, 'titleFa', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          borderRadius: 10,
                          border: '1px solid var(--sep)',
                          background: 'var(--surface-2)',
                          color: 'var(--label)',
                          fontSize: 12.5,
                          fontWeight: 600,
                        }}
                      />
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)' }}>
                          متن اعلان
                        </label>
                        <span style={{ fontSize: 10.5, color: 'var(--label-3)' }}>
                          متغیرها: {'{routineName}'}، {'{days}'}، {'{discountCode}'}
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={rule.descFa || ''}
                        onChange={e => handleChangeField(rule.id, 'descFa', e.target.value)}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          borderRadius: 10,
                          border: '1px solid var(--sep)',
                          background: 'var(--surface-2)',
                          color: 'var(--label)',
                          fontSize: 12,
                          lineHeight: 1.5,
                          resize: 'vertical',
                        }}
                      />
                    </div>
                  </div>

                  {/* Right Column: Conditions, Hours, Discount Code & Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      {/* Trigger Hour if applicable */}
                      {'triggerHour' in rule && (
                        <div>
                          <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                            ساعت شروع تریگر
                          </label>
                          <select
                            value={rule.triggerHour ?? 17}
                            onChange={e => handleChangeField(rule.id, 'triggerHour', Number(e.target.value))}
                            style={{
                              width: '100%',
                              padding: '8px 10px',
                              borderRadius: 10,
                              border: '1px solid var(--sep)',
                              background: 'var(--surface-2)',
                              color: 'var(--label)',
                              fontSize: 12,
                              fontWeight: 600,
                            }}
                          >
                            {Array.from({ length: 24 }).map((_, i) => (
                              <option key={i} value={i}>
                                {i < 10 ? `۰${toPersianDigits(i)}:۰۰` : `${toPersianDigits(i)}:۰۰`}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Threshold Days if applicable */}
                      {'thresholdDays' in rule && (
                        <div>
                          <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                            آستانه روزها
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={60}
                            value={rule.thresholdDays ?? 3}
                            onChange={e => handleChangeField(rule.id, 'thresholdDays', Number(e.target.value))}
                            style={{
                              width: '100%',
                              padding: '8px 10px',
                              borderRadius: 10,
                              border: '1px solid var(--sep)',
                              background: 'var(--surface-2)',
                              color: 'var(--label)',
                              fontSize: 12,
                            }}
                          />
                        </div>
                      )}

                      {/* Threshold Workouts if applicable */}
                      {'thresholdWorkouts' in rule && (
                        <div>
                          <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                            حداقل جلسات تمرین
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={30}
                            value={rule.thresholdWorkouts ?? 3}
                            onChange={e => handleChangeField(rule.id, 'thresholdWorkouts', Number(e.target.value))}
                            style={{
                              width: '100%',
                              padding: '8px 10px',
                              borderRadius: 10,
                              border: '1px solid var(--sep)',
                              background: 'var(--surface-2)',
                              color: 'var(--label)',
                              fontSize: 12,
                            }}
                          />
                        </div>
                      )}

                      {/* Action Label */}
                      <div>
                        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                          متن دکمه اقدام
                        </label>
                        <input
                          type="text"
                          value={rule.actionLabelFa || ''}
                          onChange={e => handleChangeField(rule.id, 'actionLabelFa', e.target.value)}
                          style={{
                            width: '100%',
                            padding: '8px 10px',
                            borderRadius: 10,
                            border: '1px solid var(--sep)',
                            background: 'var(--surface-2)',
                            color: 'var(--label)',
                            fontSize: 12,
                          }}
                        />
                      </div>
                    </div>

                    {/* Discount Code Selector for Remarketing */}
                    {('discountCode' in rule || rule.category === 'remarketing') && (
                      <div>
                        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                          کد تخفیف اختصاصی این کمپین
                        </label>
                        <select
                          value={rule.discountCode || ''}
                          onChange={e => handleChangeField(rule.id, 'discountCode', e.target.value)}
                          style={{
                            width: '100%',
                            padding: '8px 10px',
                            borderRadius: 10,
                            border: '1px solid var(--sep)',
                            background: 'var(--surface-2)',
                            color: 'var(--label)',
                            fontSize: 12,
                            fontWeight: 700,
                            direction: 'ltr',
                          }}
                        >
                          <option value="">-- بدون کد تخفیف --</option>
                          {discountCodes.map(code => (
                            <option key={code.id} value={code.code}>
                              {code.code} ({code.tier === 'plus' ? 'پلاس' : 'پریمیوم'} - {code.note || `${code.durationDays} روز`})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
