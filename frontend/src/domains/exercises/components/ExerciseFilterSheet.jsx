import { useMemo, useState } from 'react'
import { t, tn, getLang } from '@shared/lib/i18n/i18n.js'
import { BODYPARTS, CATEGORIES, EXDB, allExercises, equipmentOf, categoriesOf } from '../lib/exercises.js'
import { ALL_EQUIPMENT, ACC_V, activeProfile, exAvailable, profileEquipment, eqAvailable, equipmentIcon } from '../lib/equipment.js'
import { groupEquipment } from '../lib/equipment-groups.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import Icon from '@shared/ui/Icon.jsx'
import EquipmentArtwork from './EquipmentArtwork.jsx'
import FilterChoiceGroups, { BODY_GROUPS, CATEGORY_GROUPS } from './FilterChoiceGroups.jsx'
import { Button } from '@shared/ui/controls.jsx'
import './exercise-filter-sheet.css'

export { equipmentIcon }

export function bodyPartIcon(bp) {
  if (!bp) return 'figureStrength'
  const low = bp.toLowerCase()
  if (low.includes('chest')) return 'figureStrength'
  if (low.includes('back')) return 'pullup'
  if (low.includes('leg')) return 'legs'
  if (low.includes('arm')) return 'arm'
  if (low.includes('waist')) return 'abs'
  if (low.includes('shoulder')) return 'figureStrength'
  if (low.includes('cardio')) return 'figureRun'
  return 'figureStrength'
}

export default function ExerciseFilterSheet({
  S,
  initialFilters = {},
  onlyEquipment = false,
  onApply,
  close
}) {
  const safeS = S || useStore.getState().S || {}
  const [tab, setTab] = useState('eq') // 'eq' | 'bp' | 'cat'
  const [eqSearch, setEqSearch] = useState('')
  const [selectedEqs, setSelectedEqs] = useState(() => new Set(initialFilters.eqs || []))
  const [selectedBps, setSelectedBps] = useState(() => new Set(initialFilters.bps || []))
  const [selectedCats, setSelectedCats] = useState(() => {
    if (initialFilters.cats && initialFilters.cats.length > 0) {
      return new Set(initialFilters.cats)
    }
    return new Set()
  })
  const profile = activeProfile(safeS)
  const [profileEqList, setProfileEqList] = useState(() => (profile ? profileEquipment(profile) : []))
  const [initialProfileEqSet] = useState(() => new Set(profile ? profileEquipment(profile) : []))
  const profileEqSet = useMemo(() => new Set(profileEqList), [profileEqList])
  const [onlyAvailableEq, setOnlyAvailableEq] = useState(() => {
    if (initialFilters.onlyAvailableEq !== undefined) return !!initialFilters.onlyAvailableEq
    return !!profile
  })
  const allList = useMemo(() => allExercises(safeS) || [], [safeS])

  // Count exercises per equipment
  const eqCounts = useMemo(() => {
    const counts = {}
    allList.forEach(e => {
      if (e?.eq) counts[e.eq] = (counts[e.eq] || 0) + 1
    })
    return counts
  }, [allList])

  // Count exercises per body part
  const bpCounts = useMemo(() => {
    const counts = {}
    allList.forEach(e => {
      if (e.bp) counts[e.bp] = (counts[e.bp] || 0) + 1
    })
    return counts
  }, [allList])

  // Count exercises per category
  const catCounts = useMemo(() => {
    const counts = {}
    allList.forEach(e => {
      if (e.cat) counts[e.cat] = (counts[e.cat] || 0) + 1
    })
    return counts
  }, [allList])

  // Calculate matching exercise count with draft filters
  const resultCount = useMemo(() => {
    let list = allList
    if (onlyAvailableEq && profile) {
      list = list.filter(e => eqAvailable(profileEqList, e))
    }
    if (selectedBps.size > 0) {
      list = list.filter(e => e.bp && selectedBps.has(e.bp))
    }
    if (selectedCats.size > 0) {
      list = list.filter(e => e.cat && selectedCats.has(e.cat))
    }
    if (selectedEqs.size > 0) {
      list = list.filter(e => e.eq && selectedEqs.has(e.eq))
    }
    return list.length
  }, [allList, onlyAvailableEq, profile, profileEqList, selectedBps, selectedCats, selectedEqs])

  const toggleEq = eq => {
    if (onlyAvailableEq && profile) {
      setProfileEqList(prev => {
        const nextSet = new Set(prev)
        if (nextSet.has(eq)) nextSet.delete(eq)
        else nextSet.add(eq)
        const nextList = Array.from(nextSet)
        const update = useStore.getState().update
        if (typeof update === 'function') {
          update(s => {
            s.equipProfiles = s.equipProfiles || []
            const target = s.equipProfiles.find(x => x.id === profile.id)
            if (target) {
              target.equipment = nextList
              target.accV = ACC_V
              target.configured = true
            }
          })
        }
        return nextList
      })
      return
    }
    setSelectedEqs(prev => {
      const next = new Set(prev)
      if (next.has(eq)) next.delete(eq)
      else next.add(eq)
      return next
    })
  }

  const toggleBp = bp => {
    setSelectedBps(prev => {
      const next = new Set(prev)
      if (next.has(bp)) next.delete(bp)
      else next.add(bp)
      return next
    })
  }

  const toggleCat = cat => {
    setSelectedCats(prev => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  const resetAll = () => {
    setSelectedEqs(new Set())
    if (!onlyEquipment) {
      setSelectedBps(new Set())
      setSelectedCats(new Set())
    }
    setOnlyAvailableEq(false)
  }

  const apply = () => {
    onApply({
      eqs: Array.from(selectedEqs),
      bps: Array.from(selectedBps),
      cats: Array.from(selectedCats),
      onlyAvailableEq
    })
    close()
  }

  // Filter equipment by search term, then group with active profile equipment first when enabled
  const isFa = getLang() === 'fa'
  const groupedEqs = useMemo(() => {
    const q = eqSearch.trim().toLowerCase()
    const filtered = ALL_EQUIPMENT.filter(eq => {
      if (!q) return true
      const translated = t(eq).toLowerCase()
      return eq.toLowerCase().includes(q) || translated.includes(q)
    })
    if (onlyAvailableEq && profile && initialProfileEqSet.size > 0) {
      const inProfile = filtered.filter(eq => initialProfileEqSet.has(eq))
      const others = filtered.filter(eq => !initialProfileEqSet.has(eq))
      const groups = []
      if (inProfile.length > 0) {
        groups.push({
          id: 'in-profile',
          titleFa: `موجود در «${profile.name}»`,
          titleEn: `In "${profile.name}"`,
          items: inProfile,
        })
      }
      return [...groups, ...groupEquipment(others)]
    }
    return groupEquipment(filtered)
  }, [eqSearch, onlyAvailableEq, profile, initialProfileEqSet])

  return (
    <div className="filter-sheet-container">
      {/* Header bar */}
      <div className="filter-sheet-header">
        <button className="filter-close-btn" onClick={close} aria-label={t('Close')}>
          <Icon name="xmark" />
        </button>
        <h3 className="filter-sheet-title">{onlyEquipment ? t('Equipment') : t('Filter')}</h3>
        <div className="filter-header-count">
          {fmtNum(resultCount)} {t('Exercises')}
        </div>
      </div>

      {/* Equipment Profile availability banner if profile exists */}
      {profile && (
        <button type="button"
          className={`filter-profile-box ${onlyAvailableEq ? 'active' : ''}`}
          onClick={() => setOnlyAvailableEq(v => !v)}
          aria-pressed={onlyAvailableEq}
        >
          <div className="filter-profile-icon">
            <img src={`${import.meta.env.BASE_URL}img/settings-3d/equipment.webp`} alt="" />
          </div>
          <div className="filter-profile-info">
            <div className="filter-profile-title">
              {t('Filter by "{0}"', profile.name)}
            </div>
            <div className="filter-profile-sub">
              {onlyAvailableEq ? t('Showing what you have in "{0}"', profile.name) : t('Showing all equipment')}
            </div>
          </div>
          <div className={`filter-checkbox ${onlyAvailableEq ? 'checked' : ''}`}>
            {onlyAvailableEq && <Icon name="check" />}
          </div>
        </button>
      )}

      {/* Segmented dimension tabs */}
      {!onlyEquipment && (
        <div className="filter-dim-tabs">
          <button
            className={`filter-dim-tab ${tab === 'eq' ? 'on' : ''}`}
            onClick={() => setTab('eq')}
          >
            {t('Equipment')}
            {selectedEqs.size > 0 && <span className="filter-tab-badge">{fmtNum(selectedEqs.size)}</span>}
          </button>
          <button
            className={`filter-dim-tab ${tab === 'bp' ? 'on' : ''}`}
            onClick={() => setTab('bp')}
          >
            {t('Muscles')}
            {selectedBps.size > 0 && <span className="filter-tab-badge">{fmtNum(selectedBps.size)}</span>}
          </button>
          <button
            className={`filter-dim-tab ${tab === 'cat' ? 'on' : ''}`}
            onClick={() => setTab('cat')}
          >
            {t('Category')}
            {selectedCats.size > 0 && <span className="filter-tab-badge">{fmtNum(selectedCats.size)}</span>}
          </button>
        </div>
      )}

      {/* Tab contents */}
      <div className="filter-tab-body">
        {/* Tab 1: Equipment */}
        {tab === 'eq' && (
          <div className="filter-section">
            <div className="filter-search-wrap">
              <input
                className="input filter-search-input"
                aria-label={t('Search…')}
                placeholder={t('Search…')}
                value={eqSearch}
                onChange={e => setEqSearch(e.target.value)}
              />
              {eqSearch && (
                <button className="clear" onClick={() => setEqSearch('')} aria-label={t('Clear')}>
                  <Icon name="xmark" />
                </button>
              )}
            </div>

            <div className="filter-items-list">
              {groupedEqs.length === 0 && <p className="filter-empty">{isFa ? 'تجهیزاتی پیدا نشد.' : 'No equipment found.'}</p>}
              {groupedEqs.map(group => (
                <div key={group.id} className="filter-group">
                  <div className="filter-group-header">
                    <span className="filter-group-title">{isFa ? group.titleFa : group.titleEn}</span>
                    <span className="filter-group-count">{fmtNum(group.items.length)}</span>
                  </div>
                  <div className="filter-group-items">
                    {group.items.map(eq => {
                      const isExplicit = selectedEqs.has(eq)
                      const isIncludedByProfile = onlyAvailableEq && profile && selectedEqs.size === 0 && profileEqSet.has(eq)
                      const isSelected = isExplicit || isIncludedByProfile
                      const count = eqCounts[eq] || 0
                      return (
                        <button type="button"
                          key={eq}
                          className={`filter-item-row ${isSelected ? 'selected' : ''}`}
                          onClick={() => toggleEq(eq)}
                          aria-pressed={isSelected}
                        >
                          <div className="filter-item-thumb">
                            <EquipmentArtwork equipment={eq} />
                          </div>
                          <div className="filter-item-content">
                            <div className="filter-item-name">{t(eq)}</div>
                            <div className="filter-item-sub capitalize">{eq}</div>
                          </div>
                          {count > 0 && <span className="filter-item-count">{fmtNum(count)}</span>}
                          <div className={`filter-checkbox ${isSelected ? 'checked' : ''}`}>
                            {isSelected && <Icon name="check" />}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'bp' && (
          <div className="filter-section">
            <FilterChoiceGroups values={BODYPARTS} groups={BODY_GROUPS} selected={selectedBps}
              counts={bpCounts} onToggle={toggleBp} isFa={isFa} />
          </div>
        )}

        {tab === 'cat' && (
          <div className="filter-section">
            <FilterChoiceGroups values={CATEGORIES} groups={CATEGORY_GROUPS} selected={selectedCats}
              counts={catCounts} onToggle={toggleCat} isFa={isFa} category />
          </div>
        )}
      </div>

      {/* Sticky footer action bar */}
      <div className="filter-sheet-footer">
        <button className="filter-reset-btn" onClick={resetAll}>
          {t('Reset')}
        </button>
        <button className="filter-apply-btn" onClick={apply}>
          {t('Show results')} ({fmtNum(resultCount)})
        </button>
      </div>
    </div>
  )
}

export function openExerciseFilterSheet(opts = {}) {
  const S = opts?.S || useStore.getState().S
  const initialFilters = opts?.initialFilters || {}
  const onlyEquipment = !!opts?.onlyEquipment
  const onApply = typeof opts?.onApply === 'function' ? opts.onApply : () => {}
  return useUI.getState().openSheet(close => (
    <ExerciseFilterSheet
      S={S}
      initialFilters={initialFilters}
      onlyEquipment={onlyEquipment}
      onApply={onApply}
      close={close}
    />
  ))
}

