import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { coachHasFeature } from '@domains/coaching/lib/coach-access.js'
import { COACH_CATEGORIES } from '../coach-editor/coach-editor-model.js'
import {
  COACH_MODULES,
  COACH_GATEABLE_MODULES,
  COACH_GATEABLE_IDS,
  DEFAULT_TEMPLATE,
  countOn,
} from './coach-feature-modules.js'
import { useCoachFeaturePacks } from './useCoachFeaturePacks.js'
import CoachPackEditModal from './CoachPackEditModal.jsx'
import { ModuleChip, PackCard, StatChip } from './CoachAccessControls.jsx'
import CoachAccessMatrix from './CoachAccessMatrix.jsx'

const GREEN = '#059669'
const INDIGO = '#6366F1'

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
    try { await setCoachFeature(coach, featureId, next) } finally { setBusyCell(null) }
  }

  const handleBulkApply = async () => {
    if (!selectedIds.size) return
    setApplying(true)
    try { await applyFeaturesToCoaches([...selectedIds], bulk) } finally { setApplying(false) }
  }

  const handleColumnApply = async (moduleId, value) => {
    if (!selectedIds.size) return
    setColumnBusy(`${moduleId}:${value}`)
    try { await applyFeaturesToCoaches([...selectedIds], { [moduleId]: value }) } finally { setColumnBusy(null) }
  }

  const handleApplyPack = async pack => {
    if (!selectedIds.size) return
    setBusyPack(pack.id)
    try {
      const ok = await applyFeaturesToCoaches([...selectedIds], pack.features)
      if (ok) setBulk({ ...DEFAULT_TEMPLATE, ...pack.features })
    } finally { setBusyPack(null) }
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
        close => <CoachPackEditModal pack={pack} currentTemplate={bulk} onClose={close} onSave={savePack} />,
        { kind: 'center' }
      )
    } else setEditingPack(pack)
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
            تیک هر مربی را شخصی تغییر دهید، یک ماژول یا یک مجموعه را گروهی اعمال کنید، یا پک آماده روی گروه انتخابی بریزید. ماژولهای هستهٔ پنل همیشه روشناند.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <StatChip icon="users" label="مربی" value={coaches.length} />
        <StatChip icon="layers" label="ماژول افزودنی" value={gateableCount} tone={INDIGO} />
        <StatChip icon="lock" label="هستهٔ همیشهفعال" value={COACH_MODULES.length - gateableCount} />
        <StatChip icon="gem" label="پک ذخیرهشده" value={packs.length} tone={GREEN} />
      </div>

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
                type="text" value={savingName} autoFocus
                onChange={e => setSavingName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleSavePack() }}
                placeholder="نام پک جدید"
                style={{ padding: '6px 10px', borderRadius: 9, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 11.5, fontWeight: 700, width: 150 }}
              />
              <button type="button" onClick={handleSavePack} disabled={!savingName.trim()} style={{ padding: '6px 12px', borderRadius: 9, border: 0, background: GREEN, color: '#fff', fontSize: 11, fontWeight: 900, cursor: savingName.trim() ? 'pointer' : 'default', opacity: savingName.trim() ? 1 : 0.6 }}>ذخیره</button>
              <button type="button" onClick={() => setSavingName(null)} style={{ padding: '6px 10px', borderRadius: 9, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label-2)', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>لغو</button>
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

      {selectedCount > 0 && (
        <div style={{ background: 'var(--surface)', border: '1px solid rgba(5,150,105,0.35)', borderRadius: 14, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 900, color: 'var(--label)' }}>
              اعمال روی {toPersianDigits(selectedCount)} مربی
              <span style={{ fontWeight: 700, color: 'var(--label-3)' }}> · {toPersianDigits(templateCount)} از {toPersianDigits(gateableCount)} ماژول روشن</span>
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button type="button" onClick={() => setBulk(Object.fromEntries(COACH_GATEABLE_IDS.map(id => [id, true])))} style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', fontSize: 10.5, fontWeight: 800, color: 'var(--label-2)', cursor: 'pointer' }}>همه فعال</button>
              <button type="button" onClick={() => setBulk(Object.fromEntries(COACH_GATEABLE_IDS.map(id => [id, false])))} style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', fontSize: 10.5, fontWeight: 800, color: 'var(--label-2)', cursor: 'pointer' }}>همه غیرفعال</button>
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

      <CoachAccessMatrix
        coaches={coaches}
        loading={loading}
        groupCounts={groupCounts}
        selectedIds={selectedIds}
        selectedCount={selectedCount}
        columnBusy={columnBusy}
        busyCell={busyCell}
        onToggleSelect={toggleSelect}
        onColumnApply={handleColumnApply}
        onCellToggle={handleCell}
      />

      {editingPack && (
        <CoachPackEditModal pack={editingPack} currentTemplate={bulk} onClose={() => setEditingPack(null)} onSave={savePack} />
      )}
    </div>
  )
}
