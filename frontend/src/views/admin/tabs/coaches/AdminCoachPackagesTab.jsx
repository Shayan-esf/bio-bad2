import { useCallback, useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'
import { COACH_FEATURES, resolveCoachPackageConfig } from '@domains/coaching/index.js'
import CoachSubscriptionsPanel from './CoachSubscriptionsPanel.jsx'
import AdminCoachProRequestsPanel from './AdminCoachProRequestsPanel.jsx'
import AdminCoachBankSettingsCard from './AdminCoachBankSettingsCard.jsx'
import { AdminCoachPricingMatrix } from './AdminCoachPricingMatrix.jsx'
import { NumberInput, PriceRow, SectionTitle, StringListEditor, TextInput, Toggle } from './AdminCoachPackageControls.jsx'
import AdminCoachFreemiumCard from './AdminCoachFreemiumCard.jsx'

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

      <AdminCoachFreemiumCard
        config={config}
        update={update}
        freeFeatures={freeFeatures}
        toggleFeature={toggleFeature}
        COACH_FEATURES={COACH_FEATURES}
      />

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

      <AdminCoachPricingMatrix
        config={config}
        update={update}
        freeFeatures={freeFeatures}
        proFeatures={proFeatures}
        toggleFeature={toggleFeature}
        COACH_FEATURES={COACH_FEATURES}
        SectionTitle={SectionTitle}
        PriceRow={PriceRow}
        NumberInput={NumberInput}
        StringListEditor={StringListEditor}
        Toggle={Toggle}
      />

      <AdminCoachBankSettingsCard
        bankInfo={config?.bankInfo}
        toast={toast}
        onSaved={newBankInfo => update('bankInfo', newBankInfo)}
      />

      <AdminCoachProRequestsPanel toast={toast} onRefresh={onRefresh} />

      <CoachSubscriptionsPanel coaches={coaches} toast={toast} onRefresh={onRefresh} />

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
