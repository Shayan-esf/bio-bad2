import { useMemo, useState } from 'react'
import { t, tn } from '../lib/i18n.js'
import { BODYPARTS, CATEGORIES, EXDB, allExercises, equipmentOf, categoriesOf } from '../lib/exercises.js'
import { ALL_EQUIPMENT, activeProfile, exAvailable, profileEquipment, eqAvailable } from '../lib/equipment.js'
import { fmtNum } from '../lib/format.js'
import { useUI } from '../store/useUI.js'
import Icon from './Icon.jsx'
import { Button } from './ui.jsx'

export function equipmentIcon(eq) {
  if (!eq) return 'dumbbell'
  const low = eq.toLowerCase()
  if (low.includes('barbell') || low.includes('trap bar')) return 'barbell'
  if (low.includes('dumbbell')) return 'dumbbell'
  if (low.includes('kettlebell') || low.includes('clubbell') || low.includes('macebell')) return 'kettlebell'
  if (low.includes('cable') || low.includes('machine') || low.includes('smith') || low.includes('sled') || low.includes('assisted')) return 'machine'
  if (low.includes('body weight')) return 'figureStrength'
  if (low.includes('band')) return 'repeat'
  if (low.includes('pull-up') || low.includes('pullup')) return 'pullup'
  if (low.includes('bench')) return 'layout'
  if (low.includes('bike') || low.includes('skierg') || low.includes('elliptical') || low.includes('stepmill')) return 'bike'
  if (low.includes('ball') || low.includes('plate') || low.includes('weighted')) return 'plate'
  if (low.includes('roller')) return 'ruler'
  if (low.includes('rope')) return 'steps'
  return 'dumbbell'
}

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
  initialFilters,
  onApply,
  close
}) {
  const [tab, setTab] = useState('eq') // 'eq' | 'bp' | 'cat'
  const [eqSearch, setEqSearch] = useState('')
  const [selectedEqs, setSelectedEqs] = useState(() => new Set(initialFilters.eqs || []))
  const [selectedBps, setSelectedBps] = useState(() => new Set(initialFilters.bps || []))
  const [selectedCats, setSelectedCats] = useState(() => {
    if (initialFilters.cats && initialFilters.cats.length > 0) {
      return new Set(initialFilters.cats)
    }
    return new Set(['strength'])
  })
  const [onlyAvailableEq, setOnlyAvailableEq] = useState(() => !!initialFilters.onlyAvailableEq)

  const profile = activeProfile(S)
  const allList = useMemo(() => allExercises(S), [S])

  // Count exercises per equipment
  const eqCounts = useMemo(() => {
    const counts = {}
    allList.forEach(e => {
      if (e.eq) counts[e.eq] = (counts[e.eq] || 0) + 1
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
      list = list.filter(e => exAvailable(S, e))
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
  }, [allList, onlyAvailableEq, profile, S, selectedBps, selectedCats, selectedEqs])

  const toggleEq = eq => {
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
    setSelectedBps(new Set())
    setSelectedCats(new Set(['strength']))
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

  // Filter equipment by search term
  const filteredEqs = useMemo(() => {
    const q = eqSearch.trim().toLowerCase()
    return ALL_EQUIPMENT.filter(eq => {
      if (!q) return true
      const translated = t(eq).toLowerCase()
      return eq.toLowerCase().includes(q) || translated.includes(q)
    })
  }, [eqSearch])

  return (
    <div className="filter-sheet-container">
      {/* Header bar */}
      <div className="filter-sheet-header">
        <button className="filter-close-btn" onClick={close} aria-label={t('Close')}>
          <Icon name="xmark" />
        </button>
        <h3 className="filter-sheet-title">{t('Filter')}</h3>
        <div className="filter-header-count">
          {fmtNum(resultCount)} {t('Exercises')}
        </div>
      </div>

      {/* Equipment Profile availability banner if profile exists */}
      {profile && (
        <div
          className={`filter-profile-box ${onlyAvailableEq ? 'active' : ''}`}
          onClick={() => setOnlyAvailableEq(v => !v)}
          role="button"
          tabIndex={0}
        >
          <div className="filter-profile-icon">
            <Icon name="kettlebell" />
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
        </div>
      )}

      {/* Segmented dimension tabs */}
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
          {t('By muscle')}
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

      {/* Tab contents */}
      <div className="filter-tab-body">
        {/* Tab 1: Equipment */}
        {tab === 'eq' && (
          <div className="filter-section">
            <div className="filter-search-wrap">
              <input
                className="input filter-search-input"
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
              {filteredEqs.map(eq => {
                const isSelected = selectedEqs.has(eq)
                const count = eqCounts[eq] || 0
                return (
                  <div
                    key={eq}
                    className={`filter-item-row ${isSelected ? 'selected' : ''}`}
                    onClick={() => toggleEq(eq)}
                    role="checkbox"
                    aria-checked={isSelected}
                    tabIndex={0}
                  >
                    <div className="filter-item-thumb">
                      <Icon name={equipmentIcon(eq)} />
                    </div>
                    <div className="filter-item-content">
                      <div className="filter-item-name">{t(eq)}</div>
                      <div className="filter-item-sub capitalize">{eq}</div>
                    </div>
                    {count > 0 && <span className="filter-item-count">{fmtNum(count)}</span>}
                    <div className={`filter-checkbox ${isSelected ? 'checked' : ''}`}>
                      {isSelected && <Icon name="check" />}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Body parts */}
        {tab === 'bp' && (
          <div className="filter-section">
            <div className="filter-items-list">
              {BODYPARTS.map(bp => {
                const isSelected = selectedBps.has(bp)
                const count = bpCounts[bp] || 0
                return (
                  <div
                    key={bp}
                    className={`filter-item-row ${isSelected ? 'selected' : ''}`}
                    onClick={() => toggleBp(bp)}
                    role="checkbox"
                    aria-checked={isSelected}
                    tabIndex={0}
                  >
                    <div className="filter-item-thumb">
                      <Icon name={bodyPartIcon(bp)} />
                    </div>
                    <div className="filter-item-content">
                      <div className="filter-item-name">{t(bp)}</div>
                    </div>
                    {count > 0 && <span className="filter-item-count">{fmtNum(count)}</span>}
                    <div className={`filter-checkbox ${isSelected ? 'checked' : ''}`}>
                      {isSelected && <Icon name="check" />}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Categories */}
        {tab === 'cat' && (
          <div className="filter-section">
            <div className="filter-items-list">
              {CATEGORIES.map(cat => {
                const isSelected = selectedCats.has(cat)
                const count = catCounts[cat] || 0
                return (
                  <div
                    key={cat}
                    className={`filter-item-row ${isSelected ? 'selected' : ''}`}
                    onClick={() => toggleCat(cat)}
                    role="checkbox"
                    aria-checked={isSelected}
                    tabIndex={0}
                  >
                    <div className="filter-item-thumb">
                      <Icon name="figureRun" />
                    </div>
                    <div className="filter-item-content">
                      <div className="filter-item-name">{t(cat)}</div>
                    </div>
                    {count > 0 && <span className="filter-item-count">{fmtNum(count)}</span>}
                    <div className={`filter-checkbox ${isSelected ? 'checked' : ''}`}>
                      {isSelected && <Icon name="check" />}
                    </div>
                  </div>
                )
              })}
            </div>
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

export function openExerciseFilterSheet({ S, initialFilters = {}, onApply }) {
  return useUI.getState().openSheet(close => (
    <ExerciseFilterSheet
      S={S}
      initialFilters={initialFilters}
      onApply={onApply}
      close={close}
    />
  ))
}

