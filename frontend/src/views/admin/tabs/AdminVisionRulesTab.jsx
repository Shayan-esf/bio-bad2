import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'

export default function AdminVisionRulesTab() {
  const toast = useUI(s => s.toast)
  const [rules, setRules] = useState({})
  const [selectedRuleKey, setSelectedRuleKey] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  const loadRules = async () => {
    setLoading(true)
    try {
      const res = await api('/api/vision/rules')
      if (res?.ok && res.rules) {
        setRules(res.rules)
        const keys = Object.keys(res.rules)
        if (keys.length > 0 && (!selectedRuleKey || !res.rules[selectedRuleKey])) {
          setSelectedRuleKey(keys[0])
        }
        setHasChanges(false)
      }
    } catch (err) {
      toast('خطا در بارگذاری قوانین بیومکانیک')
      console.warn('[AdminVisionRulesTab] load error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRules()
  }, [])

  const currentRule = rules[selectedRuleKey] || null

  const handleUpdateThreshold = (field, val) => {
    if (!selectedRuleKey) return
    const num = Number(val)
    if (isNaN(num)) return
    setRules(prev => ({
      ...prev,
      [selectedRuleKey]: {
        ...prev[selectedRuleKey],
        thresholds: {
          ...(prev[selectedRuleKey]?.thresholds || {}),
          [field]: num,
        },
      },
    }))
    setHasChanges(true)
  }

  const handleUpdateFaultCue = (faultKey, cueText) => {
    if (!selectedRuleKey) return
    setRules(prev => ({
      ...prev,
      [selectedRuleKey]: {
        ...prev[selectedRuleKey],
        faults: {
          ...(prev[selectedRuleKey]?.faults || {}),
          [faultKey]: {
            ...(prev[selectedRuleKey]?.faults?.[faultKey] || {}),
            cueFa: cueText,
          },
        },
      },
    }))
    setHasChanges(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await api('/api/vision/rules', {
        method: 'POST',
        body: JSON.stringify({ rules }),
      })
      if (res?.ok) {
        toast('قوانین بیومکانیک با موفقیت ذخیره شدند')
        setHasChanges(false)
        if (res.rules) setRules(res.rules)
      } else {
        toast(res?.error || 'خطا در ذخیره قوانین')
      }
    } catch (err) {
      toast('خطا در ارتباط با سرور')
      console.error('[AdminVisionRulesTab] save error:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleResetToDefault = () => {
    if (!confirm('آیا از بازنشانی کلیه تنظیمات به مقادیر پیش‌فرض بیومکانیک اطمینان دارید؟')) return
    loadRules()
    toast('تنظیمات از سرور مجدداً بارگذاری شد')
  }

  if (loading) {
    return (
      <div className="card p-12 text-center text-sm font-bold text-[var(--label-2)]">
        در حال بارگذاری پایگاه قوانین بیومکانیک و بینایی هوش مصنوعی...
      </div>
    )
  }

  const ruleKeys = Object.keys(rules)

  return (
    <div className="space-y-5 font-sans text-start">
      {/* Top Banner */}
      <div className="card" style={{ padding: '20px 24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: 'rgba(20, 184, 166, 0.15)',
                color: '#0d9488',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
                border: '1px solid rgba(20, 184, 166, 0.25)',
              }}
            >
              <Icon name="camera" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h2 style={{ fontSize: 18, fontWeight: 900, margin: 0, color: 'var(--label)' }}>
                  مدیریت قوانین بینایی هوش مصنوعی (Vision Biomechanics)
                </h2>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: 'rgba(20, 184, 166, 0.15)',
                    color: '#0d9488',
                    fontSize: 10.5,
                    fontWeight: 900,
                  }}
                >
                  MediaPipe Pose 33-Keypoints
                </span>
              </div>
              <div className="adm-lead" style={{ margin: '4px 0 0', fontSize: 12.5 }}>
                تنظیم زوایای مفصلی، دامنه‌های نوسان (ROM)، عیب‌یابی فرم و هشدارهای صوتی فارسی مربی هوشمند.
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              onClick={handleResetToDefault}
              className="btn"
              style={{ padding: '8px 14px', fontSize: 12 }}
            >
              <Icon name="refresh" style={{ fontSize: 12 }} />
              <span>بازنشانی</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !hasChanges}
              className="btn primary"
              style={{ padding: '8px 18px', fontSize: 12, fontWeight: 900, background: hasChanges ? '#0d9488' : undefined }}
            >
              <Icon name="check" style={{ fontSize: 13 }} />
              <span>{saving ? 'درحال ذخیره...' : hasChanges ? 'ذخیره تغییرات *' : 'ذخیره شده'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Rules Selector Carousel / Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
        {ruleKeys.map(key => {
          const r = rules[key]
          const isSelected = selectedRuleKey === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedRuleKey(key)}
              style={{
                padding: '12px 14px',
                borderRadius: 14,
                border: isSelected ? '2px solid #0d9488' : '1px solid var(--sep)',
                background: isSelected ? 'rgba(20, 184, 166, 0.08)' : 'var(--surface-2)',
                textAlign: 'start',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 800, fontSize: 13, color: 'var(--label)' }}>
                  {r.name || key}
                </span>
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 800,
                    padding: '1px 6px',
                    borderRadius: 6,
                    background: 'var(--surface)',
                    color: 'var(--label-3)',
                    border: '1px solid var(--sep)',
                  }}
                >
                  {r.category || 'تمرین'}
                </span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--label-2)' }}>
                مفصل اصلی: <strong>{r.primaryJoint || 'زاویه زانو/آرنج'}</strong>
              </div>
            </button>
          )
        })}
      </div>

      {/* Selected Rule Inspector & Form */}
      {currentRule && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
          {/* Card 1: Angular ROM Thresholds */}
          <div className="card" style={{ padding: '18px 20px', borderRadius: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 style={{ fontSize: 14, fontWeight: 900, margin: 0, color: 'var(--label)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name="activity" style={{ color: '#0d9488', fontSize: 16 }} />
                <span>آستانه‌های زاویه دامنه نوسان (ROM) برای «{currentRule.name}»</span>
              </h3>
              <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
                مبنای محاسبات: درجات زاویه ۳ بعدی
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
              <div style={{ padding: '12px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--sep)' }}>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                  زاویه شروع / قفل (Ready Angle):
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="number"
                    value={currentRule.thresholds?.readyAngle ?? 165}
                    onChange={e => handleUpdateThreshold('readyAngle', e.target.value)}
                    style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-3)' }}>درجه</span>
                </div>
                <div style={{ fontSize: 10, color: 'var(--label-3)', marginTop: 4 }}>
                  مفصل در حالت باز و ایستاده کامل
                </div>
              </div>

              <div style={{ padding: '12px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--sep)' }}>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                  آغاز فاز منفی (Start Eccentric):
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="number"
                    value={currentRule.thresholds?.startEccentric ?? 150}
                    onChange={e => handleUpdateThreshold('startEccentric', e.target.value)}
                    style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-3)' }}>درجه</span>
                </div>
                <div style={{ fontSize: 10, color: 'var(--label-3)', marginTop: 4 }}>
                  تشخیص آغاز تکرار توسط سنسور
                </div>
              </div>

              <div style={{ padding: '12px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--sep)' }}>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                  دامنه کامل (Full ROM):
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="number"
                    value={currentRule.thresholds?.fullRom ?? 85}
                    onChange={e => handleUpdateThreshold('fullRom', e.target.value)}
                    style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', fontSize: 13, fontWeight: 800, color: '#0d9488' }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-3)' }}>درجه</span>
                </div>
                <div style={{ fontSize: 10, color: 'var(--label-3)', marginTop: 4 }}>
                  عمیق‌ترین نقطه انقباض یا کشش
                </div>
              </div>

              <div style={{ padding: '12px', borderRadius: 12, background: 'var(--surface)', border: '1px solid var(--sep)' }}>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                  مرز دامنه ناقص (Partial Cutoff):
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="number"
                    value={currentRule.thresholds?.partialCutoff ?? 115}
                    onChange={e => handleUpdateThreshold('partialCutoff', e.target.value)}
                    style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', fontSize: 13, fontWeight: 800, color: '#ef4444' }}
                  />
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-3)' }}>درجه</span>
                </div>
                <div style={{ fontSize: 10, color: 'var(--label-3)', marginTop: 4 }}>
                  زاویه بالاتر از این به عنوان تکرار ناقص علامت می‌خورد
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Biomechanical Faults & Voice Cues */}
          <div className="card" style={{ padding: '18px 20px', borderRadius: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 style={{ fontSize: 14, fontWeight: 900, margin: 0, color: 'var(--label)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name="volumeUp" style={{ color: '#0d9488', fontSize: 16 }} />
                <span>خطاهای بیومکانیک و فرامین صوتی هوش مصنوعی (Persian Voice Cues)</span>
              </h3>
              <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
                پخش با وب‌اسپیچ و بیپ لحظه‌ای
              </span>
            </div>

            {currentRule.faults && Object.keys(currentRule.faults).length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {Object.entries(currentRule.faults).map(([faultKey, faultMeta]) => (
                  <div
                    key={faultKey}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 12,
                      background: 'var(--surface)',
                      border: '1px solid var(--sep)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ width: 8, height: 8, borderRadius: 99, background: faultMeta.severity === 'high' ? '#ef4444' : '#f59e0b' }} />
                        <strong style={{ fontSize: 13, color: 'var(--label)' }}>
                          {faultMeta.nameFa || faultKey}
                        </strong>
                        <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
                          ({faultMeta.nameEn || faultKey})
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 800,
                          padding: '2px 8px',
                          borderRadius: 6,
                          background: faultMeta.severity === 'high' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                          color: faultMeta.severity === 'high' ? '#ef4444' : '#f59e0b',
                        }}
                      >
                        {faultMeta.severity === 'high' ? 'شدت بالا (آسیب‌رسان)' : 'شدت متوسط'}
                      </span>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                        فرمان صوتی مربی (Voice Coaching Cue):
                      </label>
                      <input
                        type="text"
                        value={faultMeta.cueFa || ''}
                        onChange={e => handleUpdateFaultCue(faultKey, e.target.value)}
                        placeholder="فرمان صوتی سریع (مثلاً: زانوها رو به بیرون ببر)..."
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          borderRadius: 8,
                          border: '1px solid var(--sep)',
                          background: 'var(--surface-2)',
                          fontSize: 12,
                          color: 'var(--label)',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--label-3)', fontSize: 12 }}>
                خطای بیومکانیکی خاصی برای این حرکت تعریف نشده است.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
