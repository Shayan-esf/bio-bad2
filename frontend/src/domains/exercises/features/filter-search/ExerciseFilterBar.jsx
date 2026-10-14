import { t } from '../../../../lib/i18n/i18n.js'
import { BODYPARTS } from '../../../../lib/exercise/exercises.js'
import { equipmentIcon } from '../../../../components/exercises/ExerciseFilterSheet.jsx'
import Icon from '../../../../components/ui/Icon.jsx'

export default function ExerciseFilterBar({
  q, setQ,
  bp, toggleBp, availableBps, bpStrip,
  eq, toggleEq, eqList, eqStrip,
  onlyFavs, setOnlyFavs, favCount,
  openFilters, activeFilterCount, clearAllFilters,
  resultCount, narrowed
}) {
  return (
    <>
      <div className="search-row" style={{ marginBottom: 10 }}>
        <div className={'search' + (narrowed ? ' has-count' : '') + (q ? ' has-clear' : '')}>
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          <input
            type="search"
            inputMode="search"
            placeholder={t('Search exercises…')}
            value={q}
            onChange={e => setQ(e.target.value)}
          />
          {narrowed && <span className="search-count">{resultCount}</span>}
          {q && (
            <button className="search-clear" onClick={() => setQ('')} aria-label={t('Clear')}>
              <Icon name="xmark" />
            </button>
          )}
        </div>

        <button
          className={'iconbtn filter-btn' + (activeFilterCount > 0 ? ' on' : '')}
          onClick={openFilters}
          title={t('Filter')}
          aria-label={t('Filter')}
        >
          <Icon name="sliderVertical" />
          {activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
        </button>
      </div>

      {/* Quick horizontal filter chips for Bodypart and Equipment */}
      <div className="hchips-wrap" ref={bpStrip}>
        <div className="hchips">
          <button
            className={'chip' + (!bp ? ' on' : '')}
            onClick={() => toggleBp('')}
          >
            {t('All')}
          </button>
          {availableBps.map(b => (
            <button
              key={b}
              className={'chip' + (bp === b ? ' on' : '')}
              onClick={() => toggleBp(b)}
            >
              {t(b)}
            </button>
          ))}
        </div>
      </div>

      <div className="hchips-wrap" ref={eqStrip} style={{ marginTop: 6, marginBottom: 12 }}>
        <div className="hchips">
          {favCount > 0 && (
            <button
              className={'chip chip-fav' + (onlyFavs ? ' on' : '')}
              onClick={() => setOnlyFavs(v => !v)}
            >
              <Icon name="bookmarkFill" />
              <span>{favCount}</span>
            </button>
          )}
          {eqList.map(item => (
            <button
              key={item}
              className={'chip' + (eq === item ? ' on' : '')}
              onClick={() => toggleEq(item)}
            >
              <Icon name={equipmentIcon(item)} />
              <span>{t(item)}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
