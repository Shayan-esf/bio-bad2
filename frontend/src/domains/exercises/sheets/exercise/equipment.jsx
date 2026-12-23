import { useMemo, useRef, useState } from 'react'

import { useStore } from '@store/core/useStore.js'


import { ALL_EQUIPMENT, newProfile, profileEquipment, ACC_V } from '@domains/exercises/lib/equipment.js'
import { groupEquipment } from '@domains/exercises/lib/equipment-groups.js'
import EquipmentArtwork from '../../components/EquipmentArtwork.jsx'
import './equipment-profile-sheet.css'

import { fmtNum } from '@shared/lib/i18n/format.js'





import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'








import Icon from '@shared/ui/Icon.jsx'

import { Button, TextField } from '@shared/ui/controls.jsx'























import { useUI } from '@store/ui/useUI.js'


const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

export function EquipmentProfileSheet({ profile, close }) {
  const update = useStore(s => s.update)
  const nameRef = useRef(null)
  const [checked, setChecked] = useState(new Set(profile ? profileEquipment(profile) : []))
  const [q, setQ] = useState('')
  const isFa = baseLang(getLang()) === 'fa'

  const toggle = k => setChecked(s => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n })
  const selectAll = () => setChecked(new Set(ALL_EQUIPMENT))
  const clearAll = () => setChecked(new Set())

  const filteredList = useMemo(() => {
    const search = q.trim().toLowerCase()
    if (!search) return ALL_EQUIPMENT
    return ALL_EQUIPMENT.filter(k => {
      const translated = t(k).toLowerCase()
      return k.toLowerCase().includes(search) || translated.includes(search)
    })
  }, [q])
  const groups = useMemo(() => groupEquipment(filteredList), [filteredList])

  const save = () => {
    const name = (nameRef.current.value || '').trim()
    if (!name) { return }
    update(s => {
      s.equipProfiles = s.equipProfiles || []
      const equipment = [...checked]
      if (profile) {
        const p = s.equipProfiles.find(x => x.id === profile.id)
        if (p) { p.name = name; p.equipment = equipment; p.accV = ACC_V; p.configured = true }
      } else {
        const p = newProfile(name); p.equipment = equipment; p.configured = true
        s.equipProfiles.push(p)
        if (!s.activeEquipId) s.activeEquipId = p.id
      }
    })
    close()
  }

  return <>
    <h3>{profile ? t('Edit profile') : t('New equipment profile')}</h3>
    <div className="muted small" style={{ marginBottom: 14 }}>
      {t('Name it after where you train (like "Home" or "Gym"), then tick what you’ve got there.')}
    </div>
    <TextField ref={nameRef} defaultValue={profile?.name || ''} placeholder={t('Profile name')} aria-label={t('Profile name')} maxLength={40} />

    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, marginBottom: 8 }}>
      <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--label-2)' }}>
        {t('Equipment')} ({fmtNum(checked.size)} / {fmtNum(ALL_EQUIPMENT.length)})
      </span>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <button
          type="button"
          onClick={selectAll}
          style={{ fontSize: 12, fontWeight: 600, color: 'var(--acc)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          {t('Select all')}
        </button>
        <span style={{ color: 'var(--border-hairline)', fontSize: 11 }}>•</span>
        <button
          type="button"
          onClick={clearAll}
          style={{ fontSize: 12, fontWeight: 600, color: 'var(--dim)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
        >
          {t('Clear')}
        </button>
      </div>
    </div>

    <div style={{ position: 'relative', marginBottom: 10 }}>
      <input
        className="input filter-search-input"
        aria-label={t('Search…')}
        style={{ width: '100%', height: 38, fontSize: 13, paddingInlineStart: 34, paddingInlineEnd: q ? 32 : 12, borderRadius: 12, background: 'var(--surface-2)' }}
        placeholder={t('Search…')}
        value={q}
        onChange={e => setQ(e.target.value)}
      />
      <Icon name="magnifier" style={{ position: 'absolute', insetInlineStart: 10, top: '50%', transform: 'translateY(-50%)', opacity: 0.5, pointerEvents: 'none', fontSize: 15 }} />
      {q && (
        <button
          type="button"
          onClick={() => setQ('')}
          aria-label={t('Clear')}
          style={{ position: 'absolute', insetInlineEnd: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', padding: 4, cursor: 'pointer', color: 'var(--dim)', display: 'flex' }}
        >
          <Icon name="xmark" style={{ fontSize: 13 }} />
        </button>
      )}
    </div>

    <div
      className="filter-items-list equip-sheet-list"
      data-nodrag
      style={{
        maxHeight: 'min(360px, 44vh)',
        overflowY: 'auto',
        padding: 4,
        borderRadius: 14,
        background: 'var(--surface-2)',
        border: '1px solid var(--border-hairline)',
        WebkitOverflowScrolling: 'touch',
      }}
    >
      {filteredList.length === 0 ? (
        <div className="muted small" style={{ textAlign: 'center', padding: '24px 0' }}>
          {t('No equipment found.')}
        </div>
      ) : (
        groups.map(group => (
          <section className="equipment-profile-group" key={group.id}>
            <div className="filter-group-header">
              <h4 className="filter-group-title">{isFa ? group.titleFa : group.titleEn}</h4>
              <span className="filter-group-count">{fmtNum(group.items.filter(item => checked.has(item)).length)} / {fmtNum(group.items.length)}</span>
            </div>
            <div className="filter-group-items">
              {group.items.map(k => {
                const on = checked.has(k)
                return (
                  <button type="button" key={k} className={'filter-item-row' + (on ? ' selected' : '')}
                    onClick={() => toggle(k)} aria-pressed={on}>
                    <span className="filter-item-thumb"><EquipmentArtwork equipment={k} /></span>
                    <span className="filter-item-content">
                      <span className="filter-item-name">{t(k)}</span>
                      {isFa && <span className="filter-item-sub capitalize">{k}</span>}
                    </span>
                    <span className={'filter-checkbox' + (on ? ' checked' : '')} aria-hidden="true">
                      {on && <Icon name="check" />}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        ))
      )}
    </div>

    <div className="dim small" style={{ marginTop: 10, lineHeight: 1.4 }}>
      {t('Body-weight exercises are always available, unless they need a pull-up bar or a bench.')}
    </div>
    <div style={{ height: 14 }} /><Button variant="primary" onClick={save}>{t('Save')}</Button>
  </>
}

export const equipmentProfileSheet = profile => ui().openSheet(close => <EquipmentProfileSheet profile={profile} close={close} />)

