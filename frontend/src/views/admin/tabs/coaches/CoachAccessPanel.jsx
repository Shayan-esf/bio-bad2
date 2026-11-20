import React, { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import { coachHasFeature } from '@domains/coaching/lib/coach-access.js'
import { COACH_CATEGORIES } from '../coach-editor/coach-editor-model.js'
import {
  COACH_MODULES,
  COACH_GATEABLE_MODULES,
  COACH_GATEABLE_IDS,
  DEFAULT_TEMPLATE,
  countOn,
  modulesOn,
} from './coach-feature-modules.js'
import { useCoachFeaturePacks } from './useCoachFeaturePacks.js'
import CoachPackEditModal from './CoachPackEditModal.jsx'

const GREEN = '#059669'
const INDIGO = '#6366F1'

function Toggle({ on, disabled, onToggle, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      style={{
        width: 36, height: 21, borderRadius: 999,
        border: '1px solid ' + (on ? 'transparent' : 'var(--sep)'),
        background: on ? GREEN : 'var(--surface-2)',
        position: 'relative', cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.5 : 1, transition: 'background 0.15s ease', flexShrink: 0,
      }}
    >
      <span style={{
        position: 'absolute', top: 2, insetInlineStart: on ? 17 : 3,
        width: 15, height: 15, borderRadius: '50%', background: '#fff',
        transition: 'inset-inline-start 0.15s ease', boxShadow: '0 1px 2px rgba(0,0,0,0.25)',
      }} />
    </button>
  )
}

function StatChip({ icon, label, value, tone = 'var(--label)' }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 7, padding: '7px 12px', borderRadius: 12,
      background: 'var(--surface)', border: '1px solid var(--sep)',
    }}>
      <Icon name={icon} size={14} />
      <span style={{ fontSize: 15, fontWeight: 900, color: tone }}>{toPersianDigits(value)}</span>
      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--label-3)' }}>{label}</span>
    </div>
  )
}

function ModuleChip({ module, on, disabled, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={on}
      style={{
        display: 'flex', alignItems: 'center', gap: 7, padding: '6px 11px', borderRadius: 10,
        border: `1px solid ${on ? 'rgba(5,150,105,0.4)' : 'var(--sep)'}`,
        background: on ? 'rgba(5,150,105,0.08)' : 'var(--surface-2)',
        color: on ? 'var(--label)' : 'var(--label-3)', fontSize: 11.5, fontWeight: 800,
        cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.5 : 1,
      }}
    >
      <Icon name={module.icon} size={13} />
      <span>{module.label}</span>
      <span style={{ fontSize: 9.5, fontWeight: 900, color: on ? GREEN : 'var(--label-3)' }}>
        {on ? 'فعال' : 'غیرفعال'}
      </span>
    </button>
  )
}

function PackCard({ pack, canApply, busy, onApply, onDelete, onEdit, onLoadTemplate }) {
  const onModules = modulesOn(pack.features)
  return (
    <div style={{
      minWidth: 208, maxWidth: 208, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 9,
      padding: '11px 12px', borderRadius: 13, background: 'var(--surface)', border: '1px solid var(--sep)',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12.5, fontWeight: 900, color: 'var(--label)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {pack.name}
          </div>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--label-3)', marginTop: 2 }}>
            {toPersianDigits(onModules.length)} ماژول روشن
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            onClick={onEdit}
            aria-label={`ویرایش پک ${pack.name}`}
            title="ویرایش پک"
            style={{
              border: 0,
              background: 'var(--surface-2)',
              color: 'var(--label-2)',
              cursor: 'pointer',
              padding: '3px 6px',
              borderRadius: 6,
              lineHeight: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="pencil" size={12} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`حذف پک ${pack.name}`}
            title="حذف پک"
            style={{
              border: 0,
              background: 'transparent',
              color: 'var(--label-3)',
              cursor: 'pointer',
              padding: '3px 4px',
              borderRadius: 6,
              lineHeight: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="xmark" size={14} />
          </button>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {COACH_GATEABLE_MODULES.map(m => {
          const dot = pack.features?.[m.id] === true
          return (
            <span
              key={m.id}
              title={`${m.label}: ${dot ? 'فعال' : 'غیرفعال'}`}
              style={{ width: 8, height: 8, borderRadius: '50%', background: dot ? GREEN : 'var(--sep)' }}
            />
          )
        })}
      </div>
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 5 }}>
        <button
          type="button"
          onClick={onApply}
          disabled={!canApply || busy}
          style={{
            padding: '7px 10px', borderRadius: 9, border: 0,
            background: canApply ? 'rgba(99,102,241,0.12)' : 'var(--surface-2)',
            color: canApply ? INDIGO : 'var(--label-3)', fontSize: 11, fontWeight: 900,
            cursor: canApply && !busy ? 'pointer' : 'default', opacity: busy ? 0.6 : 1,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          }}
        >
          <Icon name="plus" size={13} />
          <span>{busy ? 'در حال اعمال...' : 'افزودن به انتخابشدهها'}</span>
        </button>
        <button
          type="button"
          onClick={onLoadTemplate}
          title="بارگذاری ماژول‌های این پک در الگوی پایین صفحه"
          style={{
            padding: '5px 8px', borderRadius: 8, border: '1px solid var(--sep)',
            background: 'transparent', color: 'var(--label-3)', fontSize: 10, fontWeight: 700,
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
          }}
        >
          <Icon name="slider" size={11} />
          <span>بارگذاری در الگو</span>
        </button>
      </div>
    </div>
  )
}

export default function CoachAccessPanel({ coaches, loading, setCoachFeature, applyFeaturesToCoaches }) {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const { packs, loading: packsLoading, savePack, deletePack } = useCoachFeaturePacks({ toast })

  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const [bulk, setBulk] = useState(DEFAULT_TEMPLATE)
  const [busyCell, setBusyCell] = useState(null)
  const [applying, setApplying] = useState(false)
  const [busyPack, setBusyPack] = useState(null)
  const [columnBusy, setColumnBusy] = useState(null)
  const [savingName, setSavingName] = useState(null)
  const [editingPack, setEditingPack] = useState(null)

  const presentCategories = useMemo(() => {
    const have = new Set(coaches.map(c => c.category).filter(Boolean))
    return COACH_CATEGORIES.filter(c => have.has(c.id))
  }, [coaches])

  const activeGroupId = useMemo(() => {
    const sel = new Set([...selectedIds])
    const all = coaches.map(c => c.id)
    if (all.length && all.every(id => sel.has(id))) return 'all'
    for (const cat of presentCategories) {
      const ids = coaches.filter(c => c.category === cat.id).map(c => c.id)
      if (ids.length && ids.length === sel.size && ids.every(id => sel.has(id))) return cat.id
    }
    return null
  }, [selectedIds, coaches, presentCategories])

  const selectGroup = groupId => {
    if (!groupId) return
    if (activeGroupId === groupId) { setSelectedIds(new Set()); return }
    if (groupId === 'all') { setSelectedIds(new Set(coaches.map(c => c.id))); return }
    setSelectedIds(new Set(coaches.filter(c => c.category === groupId).map(c => c.id)))
  }

  const toggleSelect = id => {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleCell = async (coach, featureId) => {
    const next = !coachHasFeature(coach, featureId)
    setBusyCell(`${coach.id}:${featureId}`)
    try {
      await setCoachFeature(coach, featureId, next)
    } finally {
      setBusyCell(null)
    }
  }

  const handleBulkApply = async () => {
    if (!selectedIds.size) return
    setApplying(true)
    try {
      await applyFeaturesToCoaches([...selectedIds], bulk)
    } finally {
      setApplying(false)
    }
  }

  // One module across the whole selection — the per-column "add / remove" action.
  const handleColumnApply = async (moduleId, value) => {
    if (!selectedIds.size) return
    setColumnBusy(`${moduleId}:${value}`)
    try {
      await applyFeaturesToCoaches([...selectedIds], { [moduleId]: value })
    } finally {
      setColumnBusy(null)
    }
  }

  const handleApplyPack = async pack => {
    if (!selectedIds.size) return
    setBusyPack(pack.id)
    try {
      const ok = await applyFeaturesToCoaches([...selectedIds], pack.features)
      if (ok) setBulk({ ...DEFAULT_TEMPLATE, ...pack.features })
    } finally {
      setBusyPack(null)
    }
  }

  const handleSavePack = async () => {
    const name = (savingName || '').trim()
    if (!name) return
    const ok = await savePack({ name, features: bulk })
    if (ok) setSavingName(null)
  }

  const handleEditPack = pack => {
    if (typeof openSheet === 'function') {
      openSheet(
        close => (
          <CoachPackEditModal
            pack={pack}
            currentTemplate={bulk}
            onClose={close}
            onSave={savePack}
          />
        ),
        { kind: 'center' }
      )
    } else {
      setEditingPack(pack)
    }
  }

  const handleLoadPackToTemplate = pack => {
    setBulk({ ...DEFAULT_TEMPLATE, ...pack.features })
    toast(`الگوی ماژول‌های پک «${pack.name}» بارگذاری شد.`)
  }

  const selectedCount = selectedIds.size
  const templateCount = countOn(bulk)
  const gateableCount = COACH_GATEABLE_MODULES.length
  const groupCounts = useMemo(() => {
    const map = {}
    for (const m of COACH_MODULES) map[m.group] = (map[m.group] || 0) + 1
    return map
  }, [])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: 'linear-gradient(135deg, #0EA5E9, #6366F1)',
          color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(99,102,241,0.25)',
        }}>
          <Icon name="shield" size={20} />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: 'var(--label)' }}>
            مدیریت دسترسی ماژولهای پنل مربی
          </h3>
          <p style={{ margin: '3px 0 0', fontSize: 11.5, fontWeight: 500, color: 'var(--label-3)' }}>
            تیک هر مربی را شخصی تغییر دهید، یک ماژول یا یک مجموعه را گروهی اعمال کنید، یا پک آماده
            روی گروه انتخابی بریزید. ماژولهای هستهٔ پنل همیشه روشناند.
          </p>
        </div>
      </div>

      {/* Summary */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <StatChip icon="users" label="مربی" value={coaches.length} />
        <StatChip icon="layers" label="ماژول افزودنی" value={gateableCount} tone={INDIGO} />
        <StatChip icon="lock" label="هستهٔ همیشهفعال" value={COACH_MODULES.length - gateableCount} />
        <StatChip icon="gem" label="پک ذخیرهشده" value={packs.length} tone={GREEN} />
      </div>

      {/* Selection quick-pick */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => selectGroup('all')}
          style={{
            padding: '7px 13px', borderRadius: 999, border: `1px solid ${activeGroupId === 'all' ? INDIGO : 'var(--sep)'}`,
            background: activeGroupId === 'all' ? 'rgba(99,102,241,0.12)' : 'var(--surface)',
            color: activeGroupId === 'all' ? INDIGO : 'var(--label-2)', fontSize: 11.5, fontWeight: 800, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6,
          }}
        >
          <Icon name="users" size={13} />
          <span>همه مربیان ({toPersianDigits(coaches.length)})</span>
        </button>
        {presentCategories.map(cat => (
          <button
            key={cat.id}
            type="button"
            onClick={() => selectGroup(cat.id)}
            style={{
              padding: '7px 13px', borderRadius: 999, border: `1px solid ${activeGroupId === cat.id ? INDIGO : 'var(--sep)'}`,
              background: activeGroupId === cat.id ? 'rgba(99,102,241,0.12)' : 'var(--surface)',
              color: activeGroupId === cat.id ? INDIGO : 'var(--label-2)', fontSize: 11.5, fontWeight: 800, cursor: 'pointer',
            }}
          >
            {cat.label} ({toPersianDigits(coaches.filter(c => c.category === cat.id).length)})
          </button>
        ))}
        {selectedCount > 0 && activeGroupId === null && (
          <span style={{ alignSelf: 'center', fontSize: 11, fontWeight: 700, color: 'var(--label-3)' }}>
            {toPersianDigits(selectedCount)} مربی انتخابشده (شخصی)
          </span>
        )}
      </div>

      {/* Pack library */}
      <section style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="gem" size={15} />
            <span style={{ fontSize: 12.5, fontWeight: 900, color: 'var(--label)' }}>پکهای ماژول (مشترک بین ادمینها)</span>
          </div>
          {savingName === null ? (
            <button
              type="button"
              onClick={() => setSavingName('')}
              style={{ padding: '6px 11px', borderRadius: 9, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label-2)', fontSize: 11, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}
            >
              <Icon name="plus" size={13} />
              <span>ذخیره الگوی فعلی ({toPersianDigits(templateCount)} ماژول)</span>
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="text"
                value={savingName}
                autoFocus
                onChange={e => setSavingName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleSavePack() }}
                placeholder="نام پک جدید"
                style={{ padding: '6px 10px', borderRadius: 9, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 11.5, fontWeight: 700, width: 150 }}
              />
              <button type="button" onClick={handleSavePack} disabled={!savingName.trim()} style={{ padding: '6px 12px', borderRadius: 9, border: 0, background: GREEN, color: '#fff', fontSize: 11, fontWeight: 900, cursor: savingName.trim() ? 'pointer' : 'default', opacity: savingName.trim() ? 1 : 0.6 }}>
                ذخیره
              </button>
              <button type="button" onClick={() => setSavingName(null)} style={{ padding: '6px 10px', borderRadius: 9, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label-2)', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>
                لغو
              </button>
            </div>
          )}
        </div>
        {packsLoading ? (
          <div style={{ height: 120, borderRadius: 12, background: 'var(--surface-2)', opacity: 0.6, animation: 'pulse 1.4s ease-in-out infinite' }} />
        ) : packs.length === 0 ? (
          <div style={{ padding: '18px 4px', fontSize: 11.5, fontWeight: 700, color: 'var(--label-3)' }}>
            هنوز پکی ذخیره نشده است. با «ذخیره الگوی فعلی» یکی بسازید تا بعداً با یک کلیک روی هر گروهی اعمال شود.
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
            {packs.map(pack => (
              <PackCard
                key={pack.id}
                pack={pack}
                canApply={selectedCount > 0}
                busy={busyPack === pack.id}
                onApply={() => handleApplyPack(pack)}
                onDelete={() => deletePack(pack)}
                onEdit={() => handleEditPack(pack)}
                onLoadTemplate={() => handleLoadPackToTemplate(pack)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Bulk template */}
      {selectedCount > 0 && (
        <div style={{ background: 'var(--surface)', border: '1px solid rgba(5,150,105,0.35)', borderRadius: 14, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 900, color: 'var(--label)' }}>
              اعمال روی {toPersianDigits(selectedCount)} مربی
              <span style={{ fontWeight: 700, color: 'var(--label-3)' }}> · {toPersianDigits(templateCount)} از {toPersianDigits(gateableCount)} ماژول روشن</span>
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" onClick={() => setBulk(Object.fromEntries(COACH_GATEABLE_IDS.map(id => [id, true])))}
                style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', fontSize: 10.5, fontWeight: 800, color: 'var(--label-2)', cursor: 'pointer' }}>
                همه فعال
              </button>
              <button type="button" onClick={() => setBulk(Object.fromEntries(COACH_GATEABLE_IDS.map(id => [id, false])))}
                style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', fontSize: 10.5, fontWeight: 800, color: 'var(--label-2)', cursor: 'pointer' }}>
                همه غیرفعال
              </button>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
            {COACH_GATEABLE_MODULES.map(m => (
              <ModuleChip
                key={m.id}
                module={m}
                on={bulk[m.id] === true}
                disabled={applying}
                onToggle={() => setBulk(prev => ({ ...prev, [m.id]: prev[m.id] !== true }))}
              />
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={handleBulkApply}
              disabled={applying}
              style={{
                padding: '8px 18px', borderRadius: 10, border: 0, background: GREEN, color: '#fff',
                fontSize: 12, fontWeight: 900, cursor: applying ? 'default' : 'pointer', opacity: applying ? 0.6 : 1,
                display: 'flex', alignItems: 'center', gap: 7,
              }}
            >
              <Icon name="checkCircle" size={14} />
              <span>{applying ? 'در حال اعمال...' : `اعمال روی ${toPersianDigits(selectedCount)} مربی`}</span>
            </button>
          </div>
        </div>
      )}

      {/* Matrix */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ height: 160, background: 'var(--surface-2)', opacity: 0.6, animation: 'pulse 1.4s ease-in-out infinite' }} />
        ) : coaches.length === 0 ? (
          <div style={{ padding: 44, textAlign: 'center', fontSize: 12, fontWeight: 700, color: 'var(--label-3)' }}>
            مربیای ثبت نشده است
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 1640 }}>
              <thead>
                <tr>
                  <th style={{ position: 'sticky', left: 0, zIndex: 2, background: 'var(--surface-2)', borderBottom: '1px solid var(--sep)', minWidth: 190 }} />
                  {Object.entries(groupCounts).map(([group, count]) => (
                    <th key={group} colSpan={count} style={{ padding: '7px 10px', textAlign: 'center', fontSize: 10, fontWeight: 900, color: 'var(--label-3)', background: 'var(--surface-2)', borderBottom: '1px solid var(--sep)', borderInlineStart: '1px solid var(--sep)' }}>
                      {group}
                    </th>
                  ))}
                </tr>
                <tr>
                  <th style={{ position: 'sticky', left: 0, zIndex: 2, background: 'var(--surface-2)', padding: '10px 14px', textAlign: 'right', fontSize: 11, fontWeight: 900, color: 'var(--label-2)', borderBottom: '1px solid var(--sep)', minWidth: 190 }}>
                    مربی
                  </th>
                  {COACH_MODULES.map(m => (
                    <th
                      key={m.id}
                      title={`${m.label}${m.core ? ' — همیشه فعال' : ''}`}
                      style={{ padding: '8px 8px', textAlign: 'center', fontSize: 10.5, fontWeight: 800, color: m.core ? 'var(--label-3)' : 'var(--label-2)', borderBottom: '1px solid var(--sep)', background: 'var(--surface-2)', minWidth: 96, verticalAlign: 'top' }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                        <Icon name={m.core ? 'lock' : m.icon} size={15} />
                        <span>{m.label}</span>
                        {m.core ? (
                          <span style={{ fontSize: 8.5, fontWeight: 900, color: 'var(--label-3)', background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 999, padding: '1px 6px' }}>هسته</span>
                        ) : (
                          <div style={{ display: 'flex', gap: 3 }}>
                            <button
                              type="button"
                              disabled={!selectedCount || columnBusy !== null}
                              onClick={() => handleColumnApply(m.id, true)}
                              aria-label={`فعالکردن ${m.label} برای انتخابشدهها`}
                              title="فعال برای انتخابشدهها"
                              style={{ width: 20, height: 18, borderRadius: 6, border: '1px solid var(--sep)', background: 'var(--surface)', color: GREEN, cursor: selectedCount ? 'pointer' : 'default', opacity: selectedCount && !columnBusy ? 1 : 0.4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                              <Icon name="checkCircle" size={12} />
                            </button>
                            <button
                              type="button"
                              disabled={!selectedCount || columnBusy !== null}
                              onClick={() => handleColumnApply(m.id, false)}
                              aria-label={`غیرفعالکردن ${m.label} برای انتخابشدهها`}
                              title="غیرفعال برای انتخابشدهها"
                              style={{ width: 20, height: 18, borderRadius: 6, border: '1px solid var(--sep)', background: 'var(--surface)', color: 'var(--label-3)', cursor: selectedCount ? 'pointer' : 'default', opacity: selectedCount && !columnBusy ? 1 : 0.4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                              <Icon name="xmark" size={12} />
                            </button>
                          </div>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {coaches.map(coach => (
                  <tr key={coach.id} style={{ background: selectedIds.has(coach.id) ? 'rgba(99,102,241,0.05)' : 'transparent' }}>
                    <td style={{ position: 'sticky', left: 0, background: 'var(--surface)', padding: '10px 14px', borderBottom: '1px solid var(--sep)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <input
                          type="checkbox"
                          checked={selectedIds.has(coach.id)}
                          onChange={() => toggleSelect(coach.id)}
                          aria-label={`انتخاب ${coach.name}`}
                          style={{ accentColor: INDIGO, width: 15, height: 15, cursor: 'pointer' }}
                        />
                        <div style={{
                          width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
                          background: coach.photoUrl ? undefined : 'var(--surface-2)', border: '1px solid var(--sep)',
                          overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 11, fontWeight: 900, color: 'var(--label-2)',
                        }}>
                          {coach.photoUrl ? (
                            <img src={coach.photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : coach.avatarId ? (
                            <CharacterAvatar id={coach.avatarId} size={30} ring={false} />
                          ) : (
                            (coach.name || 'م').trim().charAt(0)
                          )}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 130 }}>
                            {coach.name}
                          </div>
                          <div style={{ fontSize: 9.5, fontWeight: 600, color: 'var(--label-3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 130 }}>
                            {coach.specialty || '—'}
                          </div>
                        </div>
                      </div>
                    </td>
                    {COACH_MODULES.map(m => (
                      <td key={m.id} style={{ padding: '10px 8px', borderBottom: '1px solid var(--sep)', textAlign: 'center' }}>
                        {m.core ? (
                          <Icon name="lock" size={13} style={{ color: 'var(--label-3)', opacity: 0.55 }} />
                        ) : (
                          <Toggle
                            on={coachHasFeature(coach, m.id)}
                            disabled={busyCell === `${coach.id}:${m.id}`}
                            label={`${m.label} برای ${coach.name}`}
                            onToggle={() => handleCell(coach, m.id)}
                          />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editingPack && (
        <CoachPackEditModal
          pack={editingPack}
          currentTemplate={bulk}
          onClose={() => setEditingPack(null)}
          onSave={savePack}
        />
      )}
    </div>
  )
}
