import React, { useCallback, useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { COACH_FEATURES, resolveCoachPackageConfig } from '@domains/coaching/index.js'
import CoachSubscriptionsPanel from './CoachSubscriptionsPanel.jsx'
import AdminCoachProRequestsPanel from './AdminCoachProRequestsPanel.jsx'
import AdminCoachBankSettingsCard from './AdminCoachBankSettingsCard.jsx'

// ─── Helpers ────────────────────────────────────────────────────────────────

function Toggle({ on, onToggle, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      style={{
        width: 36,
        height: 21,
        borderRadius: 999,
        border: '1px solid ' + (on ? 'transparent' : 'var(--sep)'),
        background: on ? '#059669' : 'var(--surface-2)',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background 0.15s ease',
        flexShrink: 0,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 2,
          insetInlineStart: on ? 17 : 3,
          width: 15,
          height: 15,
          borderRadius: '50%',
          background: '#fff',
          transition: 'inset-inline-start 0.15s ease',
          boxShadow: '0 1px 2px rgba(0,0,0,0.25)',
        }}
      />
    </button>
  )
}

function NumberInput({ value, onChange, min = 0, step = 1 }) {
  return (
    <input
      type="number"
      value={value}
      min={min}
      step={step}
      onChange={e => onChange(Number(e.target.value))}
      style={{
        width: 90,
        padding: '5px 10px',
        borderRadius: 8,
        border: '1px solid var(--sep)',
        background: 'var(--surface-2)',
        color: 'var(--label)',
        fontSize: 12,
        fontWeight: 800,
        textAlign: 'center',
      }}
    />
  )
}

function StepperInput({ value = 0, onChange, min = 0, step = 1, presets = [3, 5, 10, 15, 20, 30, 50] }) {
  const current = Number(value) || 0
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          type="button"
          onClick={() => onChange(Math.max(min, current - step))}
          aria-label="کاهش سقف شاگرد"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface)',
            color: 'var(--label)',
            fontSize: 18,
            fontWeight: 900,
            cursor: 'pointer',
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        >
          –
        </button>
        <input
          type="number"
          value={current}
          min={min}
          step={step}
          onChange={e => onChange(Math.max(min, Number(e.target.value) || 0))}
          style={{
            width: 80,
            height: 36,
            padding: '0 8px',
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface)',
            color: 'var(--label)',
            fontSize: 14,
            fontWeight: 900,
            textAlign: 'center',
          }}
        />
        <button
          type="button"
          onClick={() => onChange(current + step)}
          aria-label="افزایش سقف شاگرد"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            border: '1px solid var(--sep)',
            background: 'var(--surface)',
            color: 'var(--label)',
            fontSize: 18,
            fontWeight: 900,
            cursor: 'pointer',
            display: 'grid',
            placeItems: 'center',
            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          }}
        >
          +
        </button>
        <span style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--label-2)', marginInlineStart: 4 }}>
          شاگرد فعال
        </span>
      </div>

      {presets?.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: 'var(--label-3)', fontWeight: 700 }}>انتخاب سریع:</span>
          {presets.map(p => {
            const isSelected = current === p
            return (
              <button
                key={p}
                type="button"
                onClick={() => onChange(p)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 8,
                  border: '1px solid ' + (isSelected ? 'var(--brand-blue, #3b82f6)' : 'var(--sep)'),
                  background: isSelected ? 'var(--brand-blue, #3b82f6)' : 'var(--surface)',
                  color: isSelected ? '#ffffff' : 'var(--label)',
                  fontSize: 11.5,
                  fontWeight: 900,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {toPersianDigits(p)} شاگرد
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function SectionTitle({ icon, title }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
      <span style={{
        display: 'grid', placeItems: 'center',
        width: 30, height: 30, borderRadius: 10,
        background: 'var(--surface-2)', color: 'var(--label-2)',
      }}>
        <Icon name={icon} size={14} />
      </span>
      <span style={{ fontSize: 13, fontWeight: 900, color: 'var(--label)' }}>{title}</span>
    </div>
  )
}

const textFieldStyle = {
  flex: 1,
  minWidth: 0,
  padding: '5px 10px',
  borderRadius: 8,
  border: '1px solid var(--sep)',
  background: 'var(--surface-2)',
  color: 'var(--label)',
  fontSize: 12,
  fontWeight: 700,
  direction: 'rtl',
}

function TextInput({ value, onChange, placeholder, style }) {
  return (
    <input
      type="text"
      value={value ?? ''}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{ ...textFieldStyle, ...style }}
    />
  )
}

// Editable list of the benefit lines shown on a plan card (add / edit / remove).
function StringListEditor({ title, items = [], onChange, placeholder }) {
  const list = Array.isArray(items) ? items : []
  const setAt = (i, v) => { const next = [...list]; next[i] = v; onChange(next) }
  const removeAt = i => onChange(list.filter((_, j) => j !== i))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
      <div style={{ fontSize: 11.5, fontWeight: 900, color: 'var(--label-2)' }}>{title}</div>
      {list.map((val, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <TextInput value={val} onChange={v => setAt(i, v)} placeholder={placeholder} />
          <button
            type="button"
            onClick={() => removeAt(i)}
            aria-label="حذف مورد"
            style={{
              width: 30, height: 30, flexShrink: 0, borderRadius: 8,
              border: '1px solid var(--sep)', background: 'var(--surface-2)',
              color: 'var(--label-3)', fontSize: 13, fontWeight: 900, cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...list, ''])}
        style={{
          alignSelf: 'flex-start', padding: '5px 12px', borderRadius: 8, border: 0,
          background: 'var(--acc)', color: 'var(--on-acc)',
          fontSize: 11.5, fontWeight: 900, cursor: 'pointer',
        }}
      >
        + افزودن مورد
      </button>
    </div>
  )
}

function PriceRow({ label, baseKey, festivalKey, pricing, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--sep)' }}>
      <div style={{ flex: 1, fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--label-3)', marginBottom: 2 }}>قیمت پایه</div>
          <NumberInput
            value={pricing[baseKey] || 0}
            onChange={v => onChange({ ...pricing, [baseKey]: v })}
          />
        </div>
        <div>
          <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--label-3)', marginBottom: 2 }}>قیمت جشنواره</div>
          <NumberInput
            value={pricing[festivalKey] || 0}
            onChange={v => onChange({ ...pricing, [festivalKey]: v })}
          />
        </div>
      </div>
    </div>
  )
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function AdminCoachPackagesTab({ coaches = [], toast, onRefresh }) {
  const [config, setConfig] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api('/api/admin/coach-packages')
      setConfig(resolveCoachPackageConfig(res?.config))
    } catch {
      setConfig(resolveCoachPackageConfig())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const update = useCallback((path, value) => {
    setConfig(prev => {
      const next = JSON.parse(JSON.stringify(prev))
      const parts = path.split('.')
      let cur = next
      for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]]
      cur[parts[parts.length - 1]] = value
      return next
    })
    setDirty(true)
  }, [])

  const save = useCallback(async () => {
    setSaving(true)
    try {
      const res = await api('/api/admin/coach-packages/save', { method: 'POST', body: JSON.stringify({ config }) })
      if (res?.ok) {
        toast?.('تنظیمات پکیج‌ها ذخیره شد.')
        setDirty(false)
      } else {
        toast?.('خطا در ذخیره‌سازی')
      }
    } catch {
      toast?.('خطا در ارتباط با سرور')
    } finally {
      setSaving(false)
    }
  }, [config, toast])

  if (loading) {
    return (
      <div style={{ padding: 32, textAlign: 'center', color: 'var(--label-3)', fontSize: 13 }}>
        در حال بارگذاری...
      </div>
    )
  }

  const freeFeatures = config?.packageFeatures?.free || []
  const proFeatures = config?.packageFeatures?.pro || []

  const toggleFeature = (tier, featureId) => {
    const list = tier === 'free' ? [...freeFeatures] : [...proFeatures]
    const idx = list.indexOf(featureId)
    if (idx >= 0) list.splice(idx, 1)
    else list.push(featureId)
    update(`packageFeatures.${tier}`, list)
  }

  return (
    <div dir="rtl" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Save bar */}
      {dirty && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 12, padding: '10px 16px',
          background: '#f59e0b1a', border: '1px solid #f59e0b40', borderRadius: 12,
        }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--label-2)' }}>
            تغییرات ذخیره‌نشده وجود دارد
          </span>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            style={{
              padding: '6px 18px', borderRadius: 9, border: 0,
              background: '#059669', color: '#fff', fontSize: 12, fontWeight: 900, cursor: 'pointer',
            }}
          >
            {saving ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
          </button>
        </div>
      )}

      {/* 1. Freemium & Base Plan (Free Tier) Settings */}
      <div
        style={{
          background: 'var(--surface)',
          border: '1.5px solid var(--brand-blue, #3b82f6)',
          borderRadius: 16,
          padding: 20,
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 4px 20px -4px rgba(59, 130, 246, 0.08)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                display: 'grid', placeItems: 'center',
                width: 36, height: 36, borderRadius: 12,
                background: 'color-mix(in srgb, var(--brand-blue, #3b82f6) 15%, transparent)',
                color: 'var(--brand-blue, #3b82f6)',
              }}
            >
              <Icon name="users" size={18} />
            </span>
            <div>
              <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--label)' }}>
                مدیریت پلن پایه و رایگان مربیان (Freemium)
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--label-3)' }}>
                تنظیم سقف شاگردان رایگان، تعیین فیچرهای فعال و ویرایش مزایای پلن پایه
              </div>
            </div>
          </div>
          <span
            style={{
              padding: '4px 12px',
              borderRadius: 999,
              background: 'color-mix(in srgb, #10b981 12%, transparent)',
              color: '#059669',
              fontSize: 12,
              fontWeight: 900,
            }}
          >
            سقف فعلی: {toPersianDigits(config?.freeQuota?.trainees ?? 10)} شاگرد رایگان
          </span>
        </div>

        {/* Part A: Trainee Stepper & Presets */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 14,
            padding: 16,
            marginBottom: 16,
            border: '1px solid var(--sep)',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)', marginBottom: 4 }}>
            سقف مجاز شاگردان برای مربیان پلن رایگان
          </div>
          <div style={{ fontSize: 11, color: 'var(--label-3)', marginBottom: 12, lineHeight: 1.6 }}>
            مربیان فاقد اشتراک PRO تا این تعداد شاگرد را می‌توانند به رایگان مدیریت کنند. پس از رسیدن به این سقف، تایید شاگرد جدید منوط به ارتقا به PRO خواهد بود.
          </div>
          <StepperInput
            value={config?.freeQuota?.trainees ?? 10}
            onChange={v => update('freeQuota.trainees', v)}
            min={0}
            step={1}
            presets={[3, 5, 10, 15, 20, 25, 30, 50]}
          />
        </div>

        {/* Part B: Free Tier Feature Access */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 14,
            padding: 16,
            marginBottom: 16,
            border: '1px solid var(--sep)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)' }}>
                امکانات و ابزارهای فعال در پلن رایگان
              </div>
              <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
                مشخص کنید مربیان رایگان به کدام ابزارها دسترسی داشته باشند ({toPersianDigits(freeFeatures.length)} از {toPersianDigits(COACH_FEATURES.length)} ابزار فعال)
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                onClick={() => update('packageFeatures.free', COACH_FEATURES.map(f => f.id))}
                style={{
                  padding: '4px 10px', borderRadius: 8, border: '1px solid var(--sep)',
                  background: 'var(--surface)', color: 'var(--label-2)',
                  fontSize: 11, fontWeight: 800, cursor: 'pointer',
                }}
              >
                فعال‌سازی همه
              </button>
              <button
                type="button"
                onClick={() => update('packageFeatures.free', ['workout_bank', 'diet_bank', 'supplement_bank'])}
                style={{
                  padding: '4px 10px', borderRadius: 8, border: '1px solid var(--sep)',
                  background: 'var(--surface)', color: 'var(--label-2)',
                  fontSize: 11, fontWeight: 800, cursor: 'pointer',
                }}
              >
                حالت پیش‌فرض
              </button>
              <button
                type="button"
                onClick={() => update('packageFeatures.free', [])}
                style={{
                  padding: '4px 10px', borderRadius: 8, border: '1px solid var(--sep)',
                  background: 'var(--surface)', color: '#ef4444',
                  fontSize: 11, fontWeight: 800, cursor: 'pointer',
                }}
              >
                غیرفعال‌سازی همه
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 8 }}>
            {COACH_FEATURES.map(f => {
              const active = freeFeatures.includes(f.id)
              return (
                <div
                  key={f.id}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
                    padding: '9px 12px', borderRadius: 10,
                    background: active ? 'var(--surface)' : 'rgba(0,0,0,0.02)',
                    border: '1px solid ' + (active ? 'var(--sep)' : 'transparent'),
                    opacity: active ? 1 : 0.65,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <span style={{
                      display: 'grid', placeItems: 'center', width: 26, height: 26,
                      borderRadius: 8, flexShrink: 0,
                      background: active ? 'color-mix(in srgb, #10b981 12%, transparent)' : 'var(--surface-3, rgba(0,0,0,0.05))',
                      color: active ? '#059669' : 'var(--label-3)',
                    }}>
                      <Icon name={f.icon} size={13} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--label)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {f.label}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--label-3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {f.desc}
                      </div>
                    </div>
                  </div>
                  <Toggle
                    on={active}
                    onToggle={() => toggleFeature('free', f.id)}
                    label={`فعال/غیرفعال ${f.label} در رایگان`}
                  />
                </div>
              )
            })}
          </div>
        </div>

        {/* Part C: Free Plan Bullets Editor */}
        <div
          style={{
            background: 'var(--surface-2)',
            borderRadius: 14,
            padding: 16,
            border: '1px solid var(--sep)',
          }}
        >
          <StringListEditor
            title="مزایای متنی معرفی پلن پایه و رایگان (نمایش در کارت پلن مربی)"
            items={config?.planBullets?.free}
            onChange={v => update('planBullets.free', v)}
            placeholder="مثلاً: ساخت و ویرایش پیشنویس رایگان..."
          />
        </div>
      </div>

      {/* Festival settings */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 16 }}>
        <SectionTitle icon="sparkles" title="تنظیمات جشنواره" />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>فعال بودن جشنواره</span>
            <Toggle
              on={config?.festival?.active}
              onToggle={() => update('festival.active', !config?.festival?.active)}
              label="فعال/غیرفعال جشنواره"
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>درصد تخفیف:</span>
            <NumberInput
              value={config?.festival?.discountPct || 0}
              onChange={v => update('festival.discountPct', v)}
              min={0}
              step={1}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>عنوان جشنواره:</span>
            <TextInput
              value={config?.festival?.title || ''}
              onChange={v => update('festival.title', v)}
              placeholder="عنوان جشنواره"
              style={{ flex: '0 0 220px', width: 220 }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>تاریخ پایان:</span>
            <input
              type="text"
              value={config?.festival?.endDate || ''}
              onChange={e => update('festival.endDate', e.target.value)}
              placeholder="مثال: ۱۴۰۵/۱۲/۲۹"
              style={{
                padding: '5px 10px', borderRadius: 8, border: '1px solid var(--sep)',
                background: 'var(--surface-2)', color: 'var(--label)',
                fontSize: 12, fontWeight: 700, width: 130, direction: 'rtl',
              }}
            />
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 16 }}>
        <SectionTitle icon="creditCard" title="تعرفه ارسال برنامه (تومان)" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          <PriceRow
            label="برنامه تمرینی یا غذایی"
            baseKey="base" festivalKey="festival"
            pricing={config?.pricing?.sendWorkoutDiet || {}}
            onChange={v => update('pricing.sendWorkoutDiet', v)}
          />
          <PriceRow
            label="برنامه مکمل یا پرسشنامه"
            baseKey="base" festivalKey="festival"
            pricing={config?.pricing?.sendSupplementQuiz || {}}
            onChange={v => update('pricing.sendSupplementQuiz', v)}
          />
          <PriceRow
            label="اشتراک PRO ماهانه"
            baseKey="base" festivalKey="festival"
            pricing={config?.pricing?.proMonthly || {}}
            onChange={v => update('pricing.proMonthly', v)}
          />
          <div style={{ padding: '8px 0', borderBottom: '1px solid var(--sep)' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 8 }}>اشتراک PRO ۶ماهه</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {[
                { label: 'ماهانه پایه', key: 'baseMonthly' },
                { label: 'ماهانه جشنواره', key: 'festivalMonthly' },
                { label: 'مجموع پایه', key: 'totalBase' },
                { label: 'مجموع جشنواره', key: 'totalFestival' },
              ].map(({ label, key }) => (
                <div key={key}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--label-3)', marginBottom: 2 }}>{label}</div>
                  <NumberInput
                    value={config?.pricing?.proHalfYear?.[key] || 0}
                    onChange={v => update('pricing.proHalfYear', { ...config?.pricing?.proHalfYear, [key]: v })}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* PRO Quota */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 16 }}>
        <SectionTitle icon="layers" title="سهمیه ماهانه اشتراک PRO" />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {[
            { label: 'درصد تخفیف PRO', key: 'discountPct' },
            { label: 'برنامه تمرینی', key: 'workoutPlans' },
            { label: 'برنامه غذایی', key: 'dietPlans' },
            { label: 'برنامه مکمل', key: 'supplementPlans' },
            { label: 'پرسشنامه', key: 'questionnaires' },
          ].map(({ label, key }) => (
            <div key={key}>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--label-3)', marginBottom: 4 }}>{label}</div>
              <NumberInput
                value={config?.proQuota?.[key] || 0}
                onChange={v => update(`proQuota.${key}`, v)}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Plan benefit copy shown on the coach's plan cards */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 16 }}>
        <SectionTitle icon="star" title="مزایای نمایش‌داده‌شده در کارت پلن PRO" />
        <p style={{ margin: '0 0 14px', fontSize: 11.5, fontWeight: 700, color: 'var(--label-3)', lineHeight: 1.8 }}>
          این خطوط روی کارت اشتراک PRO در پنل مربی نمایش داده می‌شوند. (مزایای پلن پایه در بخش «مدیریت پلن پایه و رایگان» در بالای صفحه قابل تنظیم است).
        </p>
        <div style={{ maxWidth: 500 }}>
          <StringListEditor
            title="مزایای پلن PRO"
            items={config?.planBullets?.pro}
            onChange={v => update('planBullets.pro', v)}
            placeholder="متن مزیت..."
          />
        </div>
      </div>

      {/* Feature matrix */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 16 }}>
        <SectionTitle icon="shield" title="ماتریس فیچرهای فریمیوم / پریمیوم" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {/* Header */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '6px 0', borderBottom: '1px solid var(--sep)',
            fontSize: 11, fontWeight: 900, color: 'var(--label-3)',
          }}>
            <div style={{ flex: 1 }}>ابزار</div>
            <div style={{ width: 80, textAlign: 'center' }}>رایگان</div>
            <div style={{ width: 80, textAlign: 'center', color: '#7c3aed' }}>PRO</div>
          </div>
          {COACH_FEATURES.map(f => (
            <div key={f.id} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 0', borderBottom: '1px solid var(--sep)',
            }}>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name={f.icon} size={13} style={{ color: 'var(--label-3)', flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)' }}>{f.label}</div>
                  <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--label-3)' }}>{f.desc}</div>
                </div>
              </div>
              <div style={{ width: 80, display: 'flex', justifyContent: 'center' }}>
                <Toggle
                  on={freeFeatures.includes(f.id)}
                  onToggle={() => toggleFeature('free', f.id)}
                  label={`${f.label} در رایگان`}
                />
              </div>
              <div style={{ width: 80, display: 'flex', justifyContent: 'center' }}>
                <Toggle
                  on={proFeatures.includes(f.id)}
                  onToggle={() => toggleFeature('pro', f.id)}
                  label={`${f.label} در PRO`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Platform Bank Info Settings for Card-to-Card PRO payments */}
      <AdminCoachBankSettingsCard
        bankInfo={config?.bankInfo}
        toast={toast}
        onSaved={newBankInfo => update('bankInfo', newBankInfo)}
      />

      {/* Coach PRO Card-to-Card Payment Requests Queue */}
      <AdminCoachProRequestsPanel toast={toast} onRefresh={onRefresh} />

      {/* Coach subscriptions management */}
      <CoachSubscriptionsPanel coaches={coaches} toast={toast} onRefresh={onRefresh} />

      {/* Sticky save */}
      {dirty && (
        <button
          type="button"
          onClick={save}
          disabled={saving}
          style={{
            position: 'sticky', bottom: 16,
            padding: '14px', borderRadius: 14, border: 0,
            background: '#059669', color: '#fff',
            fontSize: 13, fontWeight: 900, cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(5,150,105,0.4)',
          }}
        >
          {saving ? 'در حال ذخیره...' : '💾  ذخیره همه تغییرات'}
        </button>
      )}
    </div>
  )
}
